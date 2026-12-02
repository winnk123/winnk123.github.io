#!/usr/bin/env python3
"""Export or incrementally merge Learning Atlas course metadata from a Lecture-Scribe repository.

Reads ``course.yaml`` and each ``units/*/unit.yaml`` to produce or non-destructively update:
  1. The course entry in ``content/courses.json``
  2. The per-lecture summary file in ``content/course-articles/<course_id>.json``

By default runs in dry-run mode (prints a preview without modifying files). Pass ``--write``
to write updates safely while preserving existing hand-edited summaries, stages, leads, and takeaways.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
import re
import sys
from urllib.parse import urlsplit

try:
    import yaml
except ImportError as exc:
    raise SystemExit(
        "PyYAML is required for scaffold-course-metadata.py. "
        "Install with: pip install -r requirements-migration.txt "
        "(or run with: uv run --with pyyaml python3 scripts/scaffold-course-metadata.py ...)"
    ) from exc


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_COURSES_JSON = ROOT / "content" / "courses.json"
DEFAULT_ARTICLES_DIR = ROOT / "content" / "course-articles"
COURSE_ID_RE = re.compile(r"^[a-z0-9-]+$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
VALID_RESOURCE_KINDS = {"website", "repository", "video", "slides", "interactive", "reading", "assignment"}


def normalize_course_id(raw: str) -> str:
    cleaned = re.sub(r"[^a-z0-9-]+", "-", raw.strip().lower().replace("_", "-")).strip("-")
    if not cleaned or not COURSE_ID_RE.match(cleaned):
        raise ValueError(f"Cannot normalize invalid course id: {raw!r}")
    return cleaned


def load_yaml(path: Path) -> dict:
    data = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
    if not isinstance(data, dict):
        raise ValueError(f"Expected YAML mapping in {path}")
    return data


def is_https_url(url: str) -> bool:
    if not url:
        return False
    parsed = urlsplit(url.strip())
    return parsed.scheme == "https" and bool(parsed.netloc)


def source_to_resource(source: dict, *, unit_label: str) -> dict | None:
    """Convert one Lecture-Scribe unit.yaml source entry into a Learning Atlas resource item."""
    if not isinstance(source, dict):
        return None
    stype = str(source.get("type", "")).strip()
    title = str(source.get("title", "")).strip()
    url = str(source.get("url", "")).strip()
    options = source.get("options") if isinstance(source.get("options"), dict) else {}

    if not url and stype == "paper":
        arxiv_id = str(options.get("arxiv_id", "")).strip()
        doi = str(options.get("doi", "")).strip()
        if arxiv_id:
            url = f"https://arxiv.org/abs/{arxiv_id}"
        elif doi:
            url = f"https://doi.org/{doi}"

    if not url:
        return None
    if not is_https_url(url):
        print(f"[warn] {unit_label}: skipping non-HTTPS resource URL: {url}", file=sys.stderr)
        return None

    lower_url = url.lower()
    lower_title = title.lower()
    if stype == "pdf_slide":
        kind = "slides"
        label = title or "官方课件 PDF"
    elif stype == "video":
        kind = "video"
        label = "课程视频"
    elif stype == "code_repo":
        kind = "repository"
        label = title or "官方代码仓库"
    elif stype in {"notebook", "executable_py"}:
        kind = "repository" if "github.com" in lower_url and "trace=" not in lower_url else "interactive"
        label = title or ("官方代码仓库" if kind == "repository" else "官方交互讲义")
    elif stype == "paper":
        kind = "reading"
        label = title or "参考论文"
    elif stype == "web_doc":
        if "slide" in lower_url or "幻灯片" in title or "课件" in title:
            kind = "slides"
            label = "官方网页幻灯片" if "幻灯片" in title else (title or "官方网页幻灯片")
        elif any(tok in lower_url for tok in ("/lab", "hw", "assign", "problem-set")) or any(
            tok in title for tok in ("实验", "作业", "Lab", "Homework")
        ):
            kind = "assignment"
            label = title or "课程实验"
        elif "trace=" in lower_url or "interactive" in lower_title:
            kind = "interactive"
            label = title or "官方交互讲义"
        else:
            kind = "reading"
            label = "官方讲义" if title.endswith("官方讲义") else (title or "官方讲义")
    else:
        kind = "reading"
        label = title or "课程资料"

    assert kind in VALID_RESOURCE_KINDS
    return {"label": label, "kind": kind, "url": url}


def extract_section_titles(unit_dir: Path) -> list[str]:
    content = unit_dir / "notes" / "content.tex"
    if not content.is_file():
        return []
    text = content.read_text(encoding="utf-8", errors="ignore")
    titles = []
    for match in re.finditer(r"\\section\*?\{([^{}]+)\}", text):
        cleaned = re.sub(r"\\[a-zA-Z]+\s*", "", match.group(1)).strip()
        if cleaned and cleaned not in {"总结与延伸", "Synthesis and Extensions"}:
            titles.append(cleaned)
    return titles


def discover_units(source_root: Path, course_yaml: dict) -> list[tuple[int, Path, dict]]:
    """Return sorted ``(number, unit_dir, unit_data)`` tuples from ``course.yaml`` and ``units/``."""
    by_number: dict[int, Path] = {}
    for entry in course_yaml.get("units") or []:
        if not isinstance(entry, dict):
            continue
        raw_id = str(entry.get("id", "")).strip()
        rel_dir = str(entry.get("directory", "")).strip()
        if raw_id.isdigit() and rel_dir:
            candidate = (source_root / rel_dir).resolve()
            if (candidate / "unit.yaml").is_file():
                by_number[int(raw_id)] = candidate

    units_root = source_root / "units"
    if units_root.is_dir():
        for child in sorted(units_root.iterdir()):
            if not child.is_dir() or not (child / "unit.yaml").is_file():
                continue
            unit_data = load_yaml(child / "unit.yaml")
            raw_id = str(unit_data.get("id", "")).strip()
            if raw_id.isdigit():
                by_number.setdefault(int(raw_id), child.resolve())

    result: list[tuple[int, Path, dict]] = []
    for number in sorted(by_number):
        unit_dir = by_number[number]
        unit_data = load_yaml(unit_dir / "unit.yaml")
        result.append((number, unit_dir, unit_data))
    return result


def build_lecture_entry(number: int, unit_dir: Path, unit_data: dict, default_instructor: str) -> dict:
    lecture_id = f"lecture-{number:02d}"
    title = str(unit_data.get("title", "")).strip() or f"Lecture {number:02d}"
    instructor = str(unit_data.get("instructor", "")).strip() or default_instructor or "TODO: 授课人"
    raw_date = str(unit_data.get("publish_date", "")).strip()
    if DATE_RE.match(raw_date):
        date = raw_date
    else:
        if raw_date:
            print(f"[warn] {lecture_id}: non-ISO publish_date {raw_date!r}; emitting placeholder", file=sys.stderr)
        else:
            print(f"[warn] {lecture_id}: missing publish_date in {unit_dir / 'unit.yaml'}", file=sys.stderr)
        date = "TODO-YYYY-MM-DD"

    resources: list[dict] = []
    seen_urls: set[str] = set()
    for src in unit_data.get("sources") or []:
        item = source_to_resource(src, unit_label=lecture_id)
        if item and item["url"] not in seen_urls:
            seen_urls.add(item["url"])
            resources.append(item)

    sections = extract_section_titles(unit_dir)
    if sections:
        hint = "、".join(sections[:4])
        summary = f"TODO: 补充本讲摘要（主要章节：{hint}）。"
    else:
        summary = f"TODO: 补充《{title}》一至两句课程摘要。"

    entry: dict = {
        "id": lecture_id,
        "number": number,
        "title": title,
        "summary": summary,
        "instructor": instructor,
        "date": date,
        "resources": resources,
    }
    if not any(item["kind"] != "video" for item in resources):
        entry["materialsNote"] = "暂未找到官方公开课件。"
    return entry


def build_article_stub(number: int, title: str, unit_dir: Path) -> dict:
    lecture_id = f"lecture-{number:02d}"
    sections = extract_section_titles(unit_dir)
    hint = f"（涵盖：{'、'.join(sections[:4])}）" if sections else ""
    return {
        "lectureId": lecture_id,
        "lead": f"TODO: 补充《{title}》单讲导读{hint}。",
        "takeaway": f"TODO: 补充《{title}》核心收获总结。",
    }


def merge_course_metadata(
    source_root: Path,
    existing_course: dict | None,
    existing_articles: dict | None,
    *,
    course_id_override: str | None = None,
    title_override: str | None = None,
    display_title_override: str | None = None,
    subtitle_override: str | None = None,
    provider_override: str | None = None,
    term_override: str | None = None,
    category_override: str | None = None,
    tags_override: list[str] | None = None,
    sync_existing: bool = False,
) -> tuple[dict, dict, dict]:
    """Build or merge ``(course_entry, articles_payload, stats)`` from a Lecture-Scribe directory."""
    course_yaml_path = source_root / "course.yaml"
    if not course_yaml_path.is_file():
        raise FileNotFoundError(f"course.yaml not found in {source_root}")
    raw_course_yaml = load_yaml(course_yaml_path)
    course_meta = raw_course_yaml.get("course") if isinstance(raw_course_yaml.get("course"), dict) else raw_course_yaml

    course_id = normalize_course_id(course_id_override or str(course_meta.get("id") or source_root.name))
    instructors = [str(item).strip() for item in (course_meta.get("instructors") or []) if str(item).strip()]
    default_instructor = ", ".join(instructors)
    target_lang = str(course_meta.get("target_lang") or "zh").strip()
    language = "zh-CN" if target_lang.lower().startswith("zh") else target_lang

    units = discover_units(source_root, raw_course_yaml)
    if not units:
        raise ValueError(f"No Lecture-Scribe units with unit.yaml found under {source_root}")

    fresh_lectures = {
        number: build_lecture_entry(number, unit_dir, unit_data, default_instructor)
        for number, unit_dir, unit_data in units
    }
    unit_dirs = {number: unit_dir for number, unit_dir, _ in units}

    if existing_course is None:
        raw_title = str(course_meta.get("title") or course_id.upper()).strip()
        short_title = title_override or course_id.upper()
        subtitle = subtitle_override or str(course_meta.get("subtitle") or raw_title).strip()
        course_resources: list[dict] = []
        course_url = str(course_meta.get("course_url") or "").strip()
        if is_https_url(course_url):
            course_resources.append({
                "label": "官方课程主页",
                "kind": "website",
                "url": course_url,
                "description": "课程大纲、日程与官方公开资料入口",
            })
        elif course_url:
            print(f"[warn] {course_id}: skipping non-HTTPS course_url: {course_url}", file=sys.stderr)

        course_entry: dict = {
            "id": course_id,
            "title": short_title,
            "subtitle": subtitle,
            "provider": provider_override or "TODO: 开课机构",
            "term": term_override or "TODO: 学期（如 Fall 2026）",
            "category": category_override or "TODO: 课程方向",
            "tags": tags_override if tags_override is not None else ["TODO: 标签"],
            "summary": f"TODO: 补充 {short_title} 课程简介。",
            "resources": course_resources,
            "stages": [
                {
                    "title": "全部讲次（待按主题拆分为 3–5 个阶段）",
                    "summary": "TODO: 按课程脉络划分学习阶段。",
                    "lectures": sorted(fresh_lectures),
                }
            ],
            "cover": {
                "label": short_title.upper(),
                "lines": [short_title.lower(), "notes."],
                "caption": "LECTURES · PAPERS · SYSTEMS",
            },
            "lectures": [fresh_lectures[num] for num in sorted(fresh_lectures)],
        }
        if display_title_override or (raw_title and raw_title != short_title):
            course_entry["displayTitle"] = display_title_override or raw_title
        added_lectures = sorted(fresh_lectures)
        updated_lectures: list[int] = []
    else:
        course_entry = json.loads(json.dumps(existing_course))
        if title_override:
            course_entry["title"] = title_override
        if display_title_override:
            course_entry["displayTitle"] = display_title_override
        if subtitle_override:
            course_entry["subtitle"] = subtitle_override
        if provider_override:
            course_entry["provider"] = provider_override
        if term_override:
            course_entry["term"] = term_override
        if category_override:
            course_entry["category"] = category_override
        if tags_override is not None:
            course_entry["tags"] = tags_override

        existing_by_num = {item["number"]: item for item in course_entry.get("lectures") or []}
        added_lectures = []
        updated_lectures = []
        for num in sorted(fresh_lectures):
            fresh = fresh_lectures[num]
            if num not in existing_by_num:
                existing_by_num[num] = fresh
                added_lectures.append(num)
            elif sync_existing:
                cur = existing_by_num[num]
                cur["title"] = fresh["title"]
                if not fresh["instructor"].startswith("TODO:"):
                    cur["instructor"] = fresh["instructor"]
                if DATE_RE.match(fresh["date"]):
                    cur["date"] = fresh["date"]
                existing_urls = {r["url"] for r in cur.get("resources") or []}
                for res in fresh["resources"]:
                    if res["url"] not in existing_urls:
                        cur.setdefault("resources", []).append(res)
                        existing_urls.add(res["url"])
                updated_lectures.append(num)

        course_entry["lectures"] = [existing_by_num[num] for num in sorted(existing_by_num)]

        if added_lectures:
            stages = course_entry.setdefault("stages", [])
            covered = {num for stage in stages for num in stage.get("lectures") or []}
            missing_from_stages = [num for num in added_lectures if num not in covered]
            if missing_from_stages:
                if stages:
                    stages[-1].setdefault("lectures", []).extend(missing_from_stages)
                else:
                    stages.append({
                        "title": "全部讲次",
                        "summary": "TODO: 按课程脉络划分学习阶段。",
                        "lectures": sorted(existing_by_num),
                    })

    existing_stubs = {}
    if existing_articles is not None:
        existing_stubs = {item["lectureId"]: item for item in existing_articles.get("lectures") or []}
    articles_lectures = []
    added_articles = 0
    for lec in course_entry["lectures"]:
        lid = lec["id"]
        if lid in existing_stubs:
            articles_lectures.append(existing_stubs[lid])
        else:
            num = lec["number"]
            articles_lectures.append(build_article_stub(num, lec["title"], unit_dirs.get(num, source_root)))
            added_articles += 1

    articles_payload = {
        "courseId": course_id,
        "language": (existing_articles or {}).get("language") or language,
        "lectures": articles_lectures,
    }
    stats = {
        "courseId": course_id,
        "isNewCourse": existing_course is None,
        "totalLectures": len(course_entry["lectures"]),
        "addedLectures": added_lectures,
        "updatedLectures": updated_lectures,
        "addedArticleStubs": added_articles,
    }
    return course_entry, articles_payload, stats


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, required=True, help="Path to Lecture-Scribe course directory (containing course.yaml).")
    parser.add_argument("--course", default=None, help="Override course id (default: course.id from course.yaml).")
    parser.add_argument("--title", default=None, help="Short course title/code (e.g. 'CS 329Z').")
    parser.add_argument("--display-title", default=None, help="Optional localized display title.")
    parser.add_argument("--subtitle", default=None, help="Course subtitle.")
    parser.add_argument("--provider", default=None, help="Institution name (e.g. 'Stanford University').")
    parser.add_argument("--term", default=None, help="Term string (e.g. 'Fall 2026').")
    parser.add_argument("--category", default=None, help="Course catalog category.")
    parser.add_argument("--tags", default=None, help="Comma-separated course tags.")
    parser.add_argument("--courses-json", type=Path, default=DEFAULT_COURSES_JSON, help="Target courses.json path.")
    parser.add_argument("--articles-dir", type=Path, default=DEFAULT_ARTICLES_DIR, help="Target content/course-articles directory.")
    parser.add_argument("--sync-existing", action="store_true", help="Also refresh title/instructor/date/new resources on existing lectures.")
    parser.add_argument("--write", action="store_true", help="Write merged metadata into courses.json and course-articles/<id>.json.")
    parser.add_argument("--print-json", action="store_true", help="Print the merged course and article payloads as JSON.")
    args = parser.parse_args()

    source_root = args.source.resolve()
    if not source_root.is_dir():
        parser.error(f"Source directory not found: {source_root}")

    courses_doc = json.loads(args.courses_json.read_text(encoding="utf-8")) if args.courses_json.is_file() else {"courses": []}
    courses_list = courses_doc.setdefault("courses", [])

    raw_course_yaml = load_yaml(source_root / "course.yaml")
    course_meta = raw_course_yaml.get("course") if isinstance(raw_course_yaml.get("course"), dict) else raw_course_yaml
    course_id = normalize_course_id(args.course or str(course_meta.get("id") or source_root.name))

    existing_index = next((idx for idx, item in enumerate(courses_list) if item.get("id") == course_id), None)
    existing_course = courses_list[existing_index] if existing_index is not None else None
    article_path = args.articles_dir / f"{course_id}.json"
    existing_articles = json.loads(article_path.read_text(encoding="utf-8")) if article_path.is_file() else None
    tags_list = [tag.strip() for tag in args.tags.split(",") if tag.strip()] if args.tags is not None else None

    course_entry, articles_payload, stats = merge_course_metadata(
        source_root,
        existing_course,
        existing_articles,
        course_id_override=course_id,
        title_override=args.title,
        display_title_override=args.display_title,
        subtitle_override=args.subtitle,
        provider_override=args.provider,
        term_override=args.term,
        category_override=args.category,
        tags_override=tags_list,
        sync_existing=args.sync_existing,
    )

    if args.write:
        if existing_index is not None:
            courses_list[existing_index] = course_entry
        else:
            courses_list.append(course_entry)
        args.courses_json.parent.mkdir(parents=True, exist_ok=True)
        args.courses_json.write_text(json.dumps(courses_doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        article_path.parent.mkdir(parents=True, exist_ok=True)
        article_path.write_text(json.dumps(articles_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        mode = "WROTE"
    else:
        mode = "DRY-RUN"

    print(
        f"[{mode}] course={stats['courseId']} "
        f"({'new' if stats['isNewCourse'] else 'existing'}): "
        f"{stats['totalLectures']} lectures total, "
        f"{len(stats['addedLectures'])} added ({stats['addedLectures']}), "
        f"{len(stats['updatedLectures'])} updated, "
        f"{stats['addedArticleStubs']} article stubs added."
    )
    if args.print_json:
        print(json.dumps({"course": course_entry, "articles": articles_payload}, ensure_ascii=False, indent=2))
    elif not args.write:
        print("Re-run with --write to update content/courses.json and content/course-articles/<id>.json (or --print-json to inspect).")


if __name__ == "__main__":
    main()
