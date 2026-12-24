"""Tests for generic Lecture-Scribe course migration and metadata scaffolding.

Run locally with migration dependencies installed:
  uv run --with latex2mathml==3.81.1 --with pylatexenc==2.10 --with pyyaml \
    python3 scripts/test-migration-pipeline.py
"""

from __future__ import annotations

import importlib.util
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

SCRIPTS_DIR = Path(__file__).resolve().parent


def load_module(name: str, filename: str):
    spec = importlib.util.spec_from_file_location(name, SCRIPTS_DIR / filename)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def make_tiny_png(path: Path) -> None:
    """Create a valid 16x16 PNG using ImageMagick convert or fallback raw bytes."""
    path.parent.mkdir(parents=True, exist_ok=True)
    if shutil.which("convert"):
        subprocess.run(
            ["convert", "-size", "16x16", "xc:navy", str(path)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
        )
        return
    # Minimal valid 1x1 PNG fallback
    path.write_bytes(
        b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01"
        b"\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc\xf8\xcf\xc0"
        b"\x00\x00\x03\x01\x01\x00\x18\xdd\x8d\xb0\x00\x00\x00\x00IEND\xaeB`\x82"
    )


class MigrationGeneralizationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        try:
            import latex2mathml  # noqa: F401
            import pylatexenc  # noqa: F401
        except ImportError:
            raise unittest.SkipTest("latex2mathml/pylatexenc not installed")
        cls.migrate = load_module("migrate_course_notes", "migrate-course-notes.py")
        cls.checker = load_module("check_course_articles", "check-course-articles.py")

    def test_course_spec_resolution_preserves_legacy_and_autodetects_lecture_scribe(self):
        cs336_spec = self.migrate.resolve_course_spec("cs336")
        self.assertEqual(cs336_spec["layout"], "legacy-cs336")
        self.assertTrue(cs336_spec["legacy_footnote_route"])

        gse_spec = self.migrate.resolve_course_spec("gse")
        self.assertEqual(gse_spec["layout"], "lecture-scribe")
        self.assertFalse(gse_spec["legacy_footnote_route"])

        with tempfile.TemporaryDirectory(prefix="atlas-test-ls-") as tmp:
            workspace = Path(tmp)
            course_dir = workspace / "Stanford_CS329Z"
            unit_dir = course_dir / "units" / "01_custom_intro"
            (unit_dir / "notes" / "figures").mkdir(parents=True)
            (course_dir / "course.yaml").write_text(
                "schema_version: 1\n"
                "course:\n"
                "  id: cs329z\n"
                "  title: CS 329Z\n"
                "units:\n"
                "- id: '01'\n"
                "  directory: units/01_custom_intro\n"
                "  title: Intro\n",
                encoding="utf-8",
            )

            discovered = self.migrate.discover_source_root("cs329z", workspace_root=workspace)
            self.assertEqual(discovered, course_dir)

            spec = self.migrate.resolve_course_spec("cs329z", course_dir)
            self.assertEqual(spec["layout"], "lecture-scribe")
            self.assertFalse(spec["legacy_footnote_route"])
            self.assertEqual(spec["default_output"].parts[-2:], ("course-articles", "cs329z"))

            resolved_dir = self.migrate.main_source_dir(1, course_dir, course_id="cs329z")
            self.assertEqual(resolved_dir, unit_dir.resolve())

            # Also verify no-PyYAML fallback path parses course.yaml cleanly
            saved_yaml = self.migrate.yaml
            try:
                self.migrate.yaml = None
                self.assertEqual(self.migrate._read_course_yaml_id(course_dir / "course.yaml"), "cs329z")
                self.assertEqual(self.migrate.main_source_dir(1, course_dir, course_id="cs329z"), unit_dir.resolve())
            finally:
                self.migrate.yaml = saved_yaml

    @unittest.skipUnless(
        all(shutil.which(cmd) for cmd in ("pdftoppm", "convert", "identify")),
        "ImageMagick and Poppler are required for end-to-end migration test",
    )
    def test_end_to_end_migrate_unregistered_lecture_scribe_course(self):
        with tempfile.TemporaryDirectory(prefix="atlas-test-e2e-") as tmp:
            root = Path(tmp)
            source_root = root / "CS329Z"
            unit_dir = source_root / "units" / "01_agent_foundations"
            (unit_dir / "notes" / "figures").mkdir(parents=True)
            (unit_dir / "audit" / "build").mkdir(parents=True)
            make_tiny_png(unit_dir / "notes" / "figures" / "fig01_loop.png")
            (source_root / "course.yaml").write_text(
                "schema_version: 1\n"
                "course:\n"
                "  id: cs329z\n"
                "  title: CS 329Z Engineering AI Agents\n"
                "units:\n"
                "- id: '01'\n"
                "  directory: units/01_agent_foundations\n"
                "  title: Agent Foundations\n",
                encoding="utf-8",
            )
            (unit_dir / "notes" / "content.tex").write_text(
                r"""\section{Agent 系统架构}
一个典型的智能体执行循环包含感知、规划与工具调用\footnote{Yao et al., 2023. \emph{ReAct}. \href{https://arxiv.org/abs/2210.03629}{arXiv:2210.03629}.}。

\begin{equation}
\pi^*(a \mid s) = \arg\max_{a} Q(s, a)
\end{equation}

\begin{knowledgebox}{核心直觉}
将工具调用与状态反馈显式解耦。
\end{knowledgebox}

\lecturefig[0.8\textwidth]{fig01_loop.png}{智能体循环示意图}

\begin{lstlisting}[language=Python,caption={最小循环示例}]
def step(state):
    return state
\end{lstlisting}
""",
                encoding="utf-8",
            )

            output_root = root / "dist" / "course-articles" / "cs329z"
            lecture = {"id": "lecture-01", "number": 1, "title": "Agent Foundations"}
            record = self.migrate.build_lecture(lecture, output_root, source_root, course_id="cs329z")

            self.assertEqual(record["lectureId"], "lecture-01")
            self.assertEqual(record["file"], "./course-articles/cs329z/lecture-01.html")
            self.assertEqual(record["unknownMacros"], {})
            self.assertEqual(record["headings"], 1)
            self.assertEqual(record["equations"], 1)
            self.assertEqual(record["callouts"], 1)
            self.assertEqual(record["codeBlocks"], 1)
            self.assertEqual(record["inlineImages"], 1)

            html_text = (output_root / "lecture-01.html").read_text(encoding="utf-8")
            self.assertIn("course=cs329z&amp;lecture=lecture-01&amp;section=course-footnote-01-1", html_text)
            self.assertIn("./assets/courses/cs329z/lecture-01/figures/", html_text)
            self.assertIn('class="course-source-figure fig-w-80"', html_text)

            article = self.checker.Article()
            article.feed(html_text)
            article.close()
            self.assertFalse(article.stack)
            self.assertEqual(len(article.images), 1)
            self.assertEqual(len(article.codes), 1)
            self.assertEqual(article.counts["math"], 1)
            self.assertEqual(article.counts["course-source-callout"], 1)
            self.assertEqual(article.counts["course-footnote-ref"], 1)

    @unittest.skipUnless(
        all(shutil.which(cmd) for cmd in ("pdftoppm", "convert", "identify")),
        "ImageMagick and Poppler are required for end-to-end animation migration test",
    )
    def test_end_to_end_migrate_lectureanim_mp4_and_poster(self):
        with tempfile.TemporaryDirectory(prefix="atlas-test-anim-") as tmp:
            root = Path(tmp)
            source_root = root / "CS25_V6"
            unit_dir = source_root / "units" / "01_attention_demo"
            (unit_dir / "notes" / "figures").mkdir(parents=True)
            (unit_dir / "notes" / "animations").mkdir(parents=True)
            (unit_dir / "audit" / "build").mkdir(parents=True)
            make_tiny_png(unit_dir / "notes" / "figures" / "qkv_poster.png")
            (unit_dir / "notes" / "animations" / "qkv.mp4").write_bytes(
                b"\x00\x00\x00\x18ftypmp42\x00\x00\x00\x00mp42isom" + b"\x00" * 256
            )
            (source_root / "course.yaml").write_text(
                "schema_version: 1\ncourse:\n  id: cs25-v6\n  title: CS25\nunits:\n- id: '01'\n  directory: units/01_attention_demo\n  title: Demo\n",
                encoding="utf-8",
            )
            (unit_dir / "notes" / "content.tex").write_text(
                r"""\section{自注意力动态演示}
并行计算查询、键与值矩阵交互。

\lectureanim[0.88\textwidth]{qkv_poster.png}{qkv.mp4}{缩放点积注意力矩阵并行投影与路由动态演示}
""",
                encoding="utf-8",
            )
            output_root = root / "dist" / "course-articles" / "cs25-v6"
            lecture = {"id": "lecture-01", "number": 1, "title": "Demo"}
            record = self.migrate.build_lecture(lecture, output_root, source_root, course_id="cs25-v6")
            self.assertEqual(record["animations"], 1)
            self.assertEqual(record["sourceAnimationRefs"], 1)
            self.assertEqual(record["inlineImages"], 0)
            self.assertEqual(record["unknownMacros"], {})

            html_text = (output_root / "lecture-01.html").read_text(encoding="utf-8")
            self.assertIn('class="course-animation-figure"', html_text)
            self.assertIn("<video ", html_text)
            self.assertIn("./assets/courses/cs25-v6/lecture-01/animations/", html_text)

            article = self.checker.Article()
            article.feed(html_text)
            article.close()
            self.assertFalse(article.stack)
            self.assertEqual(len(article.videos), 1)
            self.assertEqual(len(article.posters), 1)
            self.assertEqual(len(article.images), 0)

    def test_inline_brace_group_stays_inline_in_paragraph(self):
        with tempfile.TemporaryDirectory(prefix="atlas-test-inline-group-") as tmp:
            root = Path(tmp)
            source_root = root / "CS8803_LLM"
            unit_dir = source_root / "units" / "01_demo"
            (unit_dir / "notes" / "figures").mkdir(parents=True)
            (unit_dir / "audit" / "build").mkdir(parents=True)
            (source_root / "course.yaml").write_text(
                "schema_version: 1\ncourse:\n  id: cs8803-llm\n  title: CS8803\nunits:\n- id: '01'\n  directory: units/01_demo\n  title: Demo\n",
                encoding="utf-8",
            )
            (unit_dir / "notes" / "content.tex").write_text(
                "\\section{数值分组测试}\n模型总共处理了 26{,}811 个 token 并覆盖 1{,}024 条测试样本。\n",
                encoding="utf-8",
            )
            output_root = root / "dist" / "course-articles" / "cs8803-llm"
            lecture = {"id": "lecture-01", "number": 1, "title": "Demo"}
            self.migrate.build_lecture(lecture, output_root, source_root, course_id="cs8803-llm")
            html_text = (output_root / "lecture-01.html").read_text(encoding="utf-8")
            self.assertIn("26,811", html_text)
            self.assertIn("1,024", html_text)
            self.assertNotIn("<p>,</p>", html_text)


class ScaffoldMetadataTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        try:
            import yaml  # noqa: F401
        except ImportError:
            raise unittest.SkipTest("PyYAML not installed")
        cls.scaffold = load_module("scaffold_course_metadata", "scaffold-course-metadata.py")

    def _write_unit(self, course_root: Path, number: int, slug: str, title: str, yaml_extra: str, sections: list[str]) -> None:
        uid = f"{number:02d}"
        udir = course_root / "units" / f"{uid}_{slug}"
        (udir / "notes").mkdir(parents=True, exist_ok=True)
        (udir / "unit.yaml").write_text(
            f"schema_version: 1\nid: '{uid}'\nslug: {slug}\ntitle: {title}\n{yaml_extra}\n",
            encoding="utf-8",
        )
        body = "\n\n".join(f"\\section{{{sec}}}\n正文内容。" for sec in sections)
        (udir / "notes" / "content.tex").write_text(body + "\n", encoding="utf-8")

    def test_new_course_and_incremental_merge_preserves_hand_edits(self):
        with tempfile.TemporaryDirectory(prefix="atlas-test-scaffold-") as tmp:
            course_root = Path(tmp) / "CS329Z"
            course_root.mkdir()
            (course_root / "course.yaml").write_text(
                "schema_version: 1\n"
                "course:\n"
                "  id: cs329z\n"
                "  title: CS 329Z\n"
                "  subtitle: Engineering AI Agents\n"
                "  course_url: https://cs329z.stanford.edu/\n"
                "  source_lang: en\n"
                "  target_lang: zh\n"
                "  instructors:\n"
                "  - Diyi Yang\n"
                "units:\n"
                "- id: '01'\n"
                "  directory: units/01_intro\n"
                "  title: Introduction to AI Agents\n"
                "- id: '02'\n"
                "  directory: units/02_guest\n"
                "  title: Guest Lecture\n",
                encoding="utf-8",
            )
            self._write_unit(
                course_root,
                1,
                "intro",
                "Introduction to AI Agents",
                "instructor: Diyi Yang\n"
                "publish_date: '2026-09-23'\n"
                "sources:\n"
                "- type: pdf_slide\n"
                "  title: Lecture 1 Slides\n"
                "  url: https://cs329z.stanford.edu/slides/lec1.pdf\n"
                "- type: paper\n"
                "  title: ReAct Paper\n"
                "  options:\n"
                "    arxiv_id: '2210.03629'\n"
                "- type: video\n"
                "  url: https://www.youtube.com/watch?v=example1\n"
                "- type: web_doc\n"
                "  title: Local insecure link\n"
                "  url: http://insecure.example.com/skip\n",
                ["复合 AI 系统", "Agentic Loop"],
            )
            self._write_unit(
                course_root,
                2,
                "guest",
                "Guest Lecture",
                "instructor: Guest Speaker\n"
                "publish_date: '2026-09-28'\n"
                "sources:\n"
                "- type: video\n"
                "  url: https://www.youtube.com/watch?v=example2\n",
                ["工业界实践"],
            )

            course_entry, articles_payload, stats = self.scaffold.merge_course_metadata(
                course_root,
                None,
                None,
                provider_override="Stanford University",
                term_override="Fall 2026",
                category_override="大模型与 Agent",
                tags_override=["Agent", "系统工程"],
            )
            self.assertTrue(stats["isNewCourse"])
            self.assertEqual(stats["addedLectures"], [1, 2])
            self.assertEqual(course_entry["provider"], "Stanford University")
            self.assertEqual(course_entry["resources"][0]["url"], "https://cs329z.stanford.edu/")
            lec1, lec2 = course_entry["lectures"]
            self.assertEqual([r["kind"] for r in lec1["resources"]], ["slides", "reading", "video"])
            self.assertEqual(lec1["resources"][1]["url"], "https://arxiv.org/abs/2210.03629")
            self.assertIn("复合 AI 系统", lec1["summary"])
            self.assertIn("materialsNote", lec2)
            self.assertEqual(len(articles_payload["lectures"]), 2)

            # Simulate human edits to lecture 1 and stages, then add unit 03 incrementally
            course_entry["summary"] = "人工润色后的课程简介"
            course_entry["lectures"][0]["summary"] = "人工润色后的第 1 讲摘要"
            articles_payload["lectures"][0]["lead"] = "人工润色后的第 1 讲导读"
            self._write_unit(
                course_root,
                3,
                "rag",
                "Retrieval-Augmented Generation",
                "instructor: Michael Ryan\n"
                "publish_date: '2026-09-30'\n"
                "sources:\n"
                "- type: code_repo\n"
                "  title: Assignment 1 Harness\n"
                "  url: https://github.com/stanford-cs329z/hw1\n",
                ["检索管线", "重排与评估"],
            )

            merged_course, merged_articles, stats2 = self.scaffold.merge_course_metadata(
                course_root,
                course_entry,
                articles_payload,
            )
            self.assertFalse(stats2["isNewCourse"])
            self.assertEqual(stats2["addedLectures"], [3])
            self.assertEqual(stats2["addedArticleStubs"], 1)
            self.assertEqual(merged_course["summary"], "人工润色后的课程简介")
            self.assertEqual(merged_course["lectures"][0]["summary"], "人工润色后的第 1 讲摘要")
            self.assertEqual(merged_articles["lectures"][0]["lead"], "人工润色后的第 1 讲导读")
            self.assertEqual(merged_course["lectures"][2]["id"], "lecture-03")
            self.assertEqual(merged_course["lectures"][2]["resources"][0]["kind"], "repository")
            self.assertEqual(merged_course["stages"][-1]["lectures"], [1, 2, 3])


if __name__ == "__main__":
    unittest.main()
