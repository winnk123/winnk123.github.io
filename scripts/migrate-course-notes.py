#!/usr/bin/env python3
"""Migrate sibling LaTeX course notes (CS336, GSE, ...) into native, semantic Learning Atlas articles."""

from __future__ import annotations

import argparse
from collections import Counter
import hashlib
from html import escape, unescape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import unicodedata
import xml.etree.ElementTree as ET

from latex2mathml.converter import convert
from pylatexenc.latexwalker import (
    LatexCharsNode,
    LatexCommentNode,
    LatexEnvironmentNode,
    LatexGroupNode,
    LatexMacroNode,
    LatexMathNode,
    LatexSpecialsNode,
    LatexWalker,
    get_default_latex_context_db,
)
from pylatexenc.macrospec import EnvironmentSpec, MacroSpec, MacroStandardArgsParser, ParsedVerbatimArgs

try:
    import yaml
except ImportError:
    yaml = None


ROOT = Path(__file__).resolve().parents[1]
SOURCE_ROOT = ROOT.parent / "CS336"
COURSE_DATA = ROOT / "content" / "courses.json"
OUTPUT_ROOT = ROOT / "dist" / "course-articles" / "cs336"
COURSE_ID_RE = re.compile(r"^[a-z0-9-]+$")
LAYOUT_SPECS = {
    "legacy-cs336": {
        "layout": "legacy-cs336",
        "dir_glob": "cs336_lecture_{number:02d}_*",
        "figure_subpath": Path("figures"),
        "animation_subpath": Path("animations"),
        "aux_subpath": Path("notes.aux"),
        "body_candidates": (Path("notes-content.tex"), Path("notes.tex")),
        "legacy_footnote_route": True,
    },
    "lecture-scribe": {
        "layout": "lecture-scribe",
        "dir_glob": "units/{number:02d}_*",
        "figure_subpath": Path("notes/figures"),
        "animation_subpath": Path("notes/animations"),
        "aux_subpath": Path("audit/build/notes.aux"),
        "body_candidates": (Path("notes/content.tex"), Path("notes/notes.tex")),
        "legacy_footnote_route": False,
    },
}
COURSE_SPECS = {
    "cs336": {
        **LAYOUT_SPECS["legacy-cs336"],
        "default_source": ROOT.parent / "CS336",
        "default_output": ROOT / "dist" / "course-articles" / "cs336",
    },
    "gse": {
        **LAYOUT_SPECS["lecture-scribe"],
        "default_source": ROOT.parent / "GSE",
        "default_output": ROOT / "dist" / "course-articles" / "gse",
    },
}


def _normalize_course_key(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", value.lower())


def _read_course_yaml_id(course_yaml: Path) -> str | None:
    if not course_yaml.is_file():
        return None
    text = course_yaml.read_text(encoding="utf-8", errors="ignore")
    if yaml is not None:
        try:
            data = yaml.safe_load(text) or {}
        except Exception:
            data = {}
        if isinstance(data, dict):
            section = data.get("course") if isinstance(data.get("course"), dict) else data
            raw = section.get("id")
            if raw is not None and str(raw).strip():
                return str(raw).strip().lower().replace("_", "-")
    head = re.split(r"(?m)^units\s*:", text, maxsplit=1)[0]
    match = re.search(r"(?m)^\s*id\s*:\s*['\"]?([A-Za-z0-9_-]+)['\"]?\s*$", head)
    if match:
        return match.group(1).strip().lower().replace("_", "-")
    return None


def _read_course_yaml_units(source_root: Path) -> dict[int, Path]:
    course_yaml = source_root / "course.yaml"
    if not course_yaml.is_file():
        return {}
    text = course_yaml.read_text(encoding="utf-8", errors="ignore")
    mapping: dict[int, Path] = {}
    if yaml is not None:
        try:
            data = yaml.safe_load(text) or {}
        except Exception:
            data = {}
        if isinstance(data, dict):
            for entry in data.get("units") or []:
                if not isinstance(entry, dict):
                    continue
                raw_id = str(entry.get("id", "")).strip()
                directory = str(entry.get("directory", "")).strip()
                if raw_id.isdigit() and directory:
                    mapping[int(raw_id)] = (source_root / directory).resolve()
            if mapping:
                return mapping
    parts = re.split(r"(?m)^units\s*:\s*$", text, maxsplit=1)
    if len(parts) < 2:
        return {}
    current_id: int | None = None
    for line in parts[1].splitlines():
        if line and not line[0].isspace() and not line.startswith("-"):
            break
        id_match = re.match(r"^\s*-\s*id\s*:\s*['\"]?(\d+)['\"]?\s*$", line)
        if id_match:
            current_id = int(id_match.group(1))
            continue
        dir_match = re.match(r"^\s*directory\s*:\s*['\"]?([^'\"#]+?)['\"]?\s*$", line)
        if dir_match and current_id is not None:
            mapping[current_id] = (source_root / dir_match.group(1).strip()).resolve()
    return mapping


def discover_source_root(course_id: str, workspace_root: Path = ROOT.parent) -> Path:
    if course_id in COURSE_SPECS:
        return COURSE_SPECS[course_id]["default_source"]
    if workspace_root.is_dir():
        children = sorted(path for path in workspace_root.iterdir() if path.is_dir() and not path.name.startswith("."))
        for child in children:
            yaml_id = _read_course_yaml_id(child / "course.yaml")
            if yaml_id and (yaml_id == course_id or _normalize_course_key(yaml_id) == _normalize_course_key(course_id)):
                return child
        target_key = _normalize_course_key(course_id)
        for child in children:
            if _normalize_course_key(child.name) == target_key and ((child / "course.yaml").is_file() or (child / "units").is_dir()):
                return child
    return workspace_root / course_id.upper()


def is_lecture_scribe_root(source_root: Path) -> bool:
    return (source_root / "course.yaml").is_file() or (source_root / "units").is_dir()


def resolve_course_spec(course_id: str, source_root: Path | None = None, layout: str = "auto") -> dict:
    if not COURSE_ID_RE.match(course_id):
        raise ValueError(f"Invalid course id: {course_id!r} (expected lowercase letters, digits, hyphens)")
    if layout != "auto" and layout not in LAYOUT_SPECS:
        raise ValueError(f"Unsupported layout: {layout!r}. Valid: auto, {', '.join(sorted(LAYOUT_SPECS))}")
    resolved_source = source_root.resolve() if source_root is not None else discover_source_root(course_id)
    if layout != "auto":
        base = LAYOUT_SPECS[layout]
    elif source_root is not None and is_lecture_scribe_root(resolved_source):
        base = LAYOUT_SPECS["lecture-scribe"]
    elif course_id in COURSE_SPECS:
        base = COURSE_SPECS[course_id]
    else:
        base = LAYOUT_SPECS["lecture-scribe"]
    return {
        **base,
        "default_source": resolved_source,
        "default_output": ROOT / "dist" / "course-articles" / course_id,
    }
MAX_IMAGE_EDGE = 1920
WEBP_QUALITY = 95
MAX_ANIMATION_BYTES = 2 * 1024 * 1024

HEADING_COMMANDS = {"section": 3, "subsection": 4, "subsubsection": 5, "paragraph": 6}
MATH_ENVIRONMENTS = {"equation", "equation*", "align", "align*", "gather", "gather*", "multline", "multline*", "displaymath"}
IGNORED_MACROS = {
    "label", "index", "vspace", "hspace", "vfill", "hfill", "noindent", "centering",
    "raggedright", "arraybackslash", "small", "footnotesize", "scriptsize", "tiny", "normalsize", "large",
    "Large", "LARGE", "huge", "Huge", "bfseries", "itshape", "rmfamily", "ttfamily",
    "color", "pagebreak", "nopagebreak", "newpage", "clearpage", "phantom", "hphantom", "vphantom",
    "toprule", "midrule", "bottomrule", "hline", "cline", "cmidrule", "addlinespace", "tabularnewline",
    "selectlanguage", "foreignlanguage", "allowbreak", "linebreak", "sloppypar", "hypersetup",
    "textwidth", "textheight", "linewidth", "medskip", "bigskip", "smallskip",
    "setlength", "renewcommand", "lstset", "tabcolsep", "arraystretch", "newcolumntype",
    "samepage", "begingroup", "endgroup", "tcbset", "setcounter",
    "normalfont", "nobreak",
}
SYMBOL_MACROS = {
    "%": "%", "_": "_", "#": "#", "$": "$", "&": "&", "{": "{", "}": "}", "-": "",
    "~": "\u00a0", "S": "§", "P": "¶", "dag": "†", "ddag": "‡",
    "LaTeX": "LaTeX", "TeX": "TeX", "ldots": "…",
    "dots": "…", "textemdash": "—", "textendash": "–", "textellipsis": "…",
    "textquoteleft": "‘", "textquoteright": "’",
    "textasciitilde": "~", "textasciicircum": "^", "textbackslash": "\\",
    "textdollar": "$", "checkmark": "✓", "i": "ı",
    "o": "ø", "O": "Ø", "l": "ł", "L": "Ł", "textvisiblespace": "␣",
    ",": "\u2009", ";": "\u2004", ":": "\u2005", "!": "", " ": " ", "quad": "\u2001", "qquad": "\u2001\u2001",
}
ACCENT_MAPS = {
    "'": {"a": "á", "e": "é", "i": "í", "o": "ó", "u": "ú", "y": "ý", "c": "ć", "n": "ń", "s": "ś", "z": "ź",
          "A": "Á", "E": "É", "I": "Í", "O": "Ó", "U": "Ú", "Y": "Ý", "C": "Ć", "N": "Ń", "S": "Ś", "Z": "Ź"},
    '"': {"a": "ä", "e": "ë", "i": "ï", "o": "ö", "u": "ü", "y": "ÿ",
          "A": "Ä", "E": "Ë", "I": "Ï", "O": "Ö", "U": "Ü"},
    "`": {"a": "à", "e": "è", "i": "ì", "o": "ò", "u": "ù",
          "A": "À", "E": "È", "I": "Ì", "O": "Ò", "U": "Ù"},
    "^": {"a": "â", "e": "ê", "i": "î", "o": "ô", "u": "û",
          "A": "Â", "E": "Ê", "I": "Î", "O": "Ô", "U": "Û"},
    "~": {"a": "ã", "n": "ñ", "o": "õ", "A": "Ã", "N": "Ñ", "O": "Õ"},
    "v": {"c": "č", "s": "š", "z": "ž", "r": "ř", "e": "ě", "n": "ň", "d": "ď", "t": "ť",
          "C": "Č", "S": "Š", "Z": "Ž", "R": "Ř", "E": "Ě"},
    "H": {"o": "ő", "u": "ű", "O": "Ő", "U": "Ű"},
    "=": {"a": "ā", "e": "ē", "i": "ī", "o": "ō", "u": "ū", "A": "Ā", "E": "Ē", "I": "Ī", "O": "Ō", "U": "Ū"},
    "u": {"a": "ă", "e": "ĕ", "g": "ğ", "i": "ĭ", "o": "ŏ", "u": "ŭ", "A": "Ă", "G": "Ğ"},
    "c": {"c": "ç", "C": "Ç", "s": "ş", "S": "Ş"},
    "k": {"a": "ą", "e": "ę", "i": "į", "o": "ǫ", "u": "ų", "A": "Ą", "E": "Ę", "I": "Į", "O": "Ǫ", "U": "Ų"},
}


def normalize_math_latex(expression: str, env_name: str | None = None) -> str:
    expression = re.sub(r"\\label\s*\{[^{}]*\}", "", expression)

    def _array_cols(body: str) -> str:
        rows = body.split(r"\\")
        max_amps = max((row.count("&") for row in rows), default=1)
        return "".join("r" if idx % 2 == 0 else "l" for idx in range(max_amps + 1))

    if env_name in {"align", "align*", "aligned"}:
        cols = _array_cols(expression)
        expression = r"\begin{array}{" + cols + "}\n" + expression.strip() + "\n" + r"\end{array}"
    elif env_name in {"gather", "gather*"}:
        expression = r"\begin{array}{c}" + "\n" + expression.strip() + "\n" + r"\end{array}"
    elif env_name in {"multline", "multline*"}:
        # Join wrapped multline rows cleanly so cross-row delimiters (e.g. \Bigg[ ... \\ ... \Bigg])
        # never break latex2mathml's array parser.
        expression = re.sub(r"\\\\\s*(?:\[[^\]]*\])?", " ", expression.strip())
    elif env_name is None and r"\\" in expression and r"\begin{" not in expression:
        expression = r"\begin{array}{c}" + "\n" + expression.strip() + "\n" + r"\end{array}"

    expression = re.sub(r"\\allowbreak\b\s*", "", expression)

    def _repl_aligned(match):
        inner = match.group(1)
        return r"\begin{array}{" + _array_cols(inner) + "}" + inner + r"\end{array}"

    expression = re.sub(r"\\begin\{aligned\}(.*?)\\end\{aligned\}", _repl_aligned, expression, flags=re.S)
    expression = re.sub(r"\\begin\{gathered\}(.*?)\\end\{gathered\}", r"\\begin{array}{c}\1\\end{array}", expression, flags=re.S)
    expression = re.sub(r"\\arg\s*\\max\b", r"\\operatorname{arg\\,max}", expression)
    expression = re.sub(r"\\arg\s*\\min\b", r"\\operatorname{arg\\,min}", expression)
    expression = re.sub(r"\\arg\b", r"\\operatorname{arg}", expression)
    expression = re.sub(r"\\(?:big|Big|bigg|Bigg)[lr]?\s*\\(?:lvert|rvert)(?![A-Za-z])", "|", expression)
    expression = re.sub(r"\\(?:lvert|rvert)(?![A-Za-z])", "|", expression)
    expression = re.sub(r"\\(?:big|Big|bigg|Bigg)[lr]?\s*\\(?:lVert|rVert)(?![A-Za-z])", r"\\|", expression)
    expression = re.sub(r"\\(?:lVert|rVert)(?![A-Za-z])", r"\\|", expression)
    expression = re.sub(r"\\(?:big|Big|bigg|Bigg)[lr]?\s*\\(langle|rangle|lceil|rceil|lfloor|rfloor|\||Vert|\{|\})(?![A-Za-z])", r"\\\1", expression)
    expression = re.sub(r"\\P\b", r"\\text{¶}", expression)

    def _clean_text_arg(match):
        body = match.group(2)
        body = re.sub(r"\\textbackslash\s*", "\u29f5", body)
        for esc, rep in ((r"\_", "_"), (r"\{", "{"), (r"\}", "}"), (r"\#", "#"), (r"\%", "%"), (r"\&", "&"), (r"\$", "$")):
            body = body.replace(esc, rep)
        for acc_cmd, table in ACCENT_MAPS.items():
            if len(acc_cmd) == 1 and not acc_cmd.isalpha():
                pat = re.compile(r"\\" + re.escape(acc_cmd) + r"(?:\{([A-Za-z])\}|([A-Za-z]))")
            else:
                pat = re.compile(r"\\" + re.escape(acc_cmd) + r"\{([A-Za-z])\}")
            body = pat.sub(lambda m, t=table: t.get(m.group(1) or m.group(2), m.group(1) or m.group(2)), body)
        return match.group(1) + body + "}"

    # Split inline $...$ embedded inside \text{...}/\texttt{...} into \cmd{...} <math> \cmd{...} so latex2mathml renders nested math cleanly.
    def _split_inline_math_in_text(expr: str) -> str:
        out: list[str] = []
        i = 0
        n = len(expr)
        cmds = (r"\texttt{", r"\textbf{", r"\textit{", r"\text{")
        while i < n:
            matched_cmd = next((c for c in cmds if expr.startswith(c, i)), None)
            if matched_cmd:
                depth = 1
                j = i + len(matched_cmd)
                while j < n and depth > 0:
                    if expr[j] == "\\" and j + 1 < n:
                        j += 2
                        continue
                    if expr[j] == "{":
                        depth += 1
                    elif expr[j] == "}":
                        depth -= 1
                    j += 1
                inner = expr[i + len(matched_cmd) : j - 1]
                if "$" in inner and re.search(r"(?<!\\)\$", inner):
                    parts = re.split(r"(?<!\\)\$", inner)
                    rebuilt: list[str] = []
                    for idx, part in enumerate(parts):
                        if not part:
                            continue
                        if idx % 2 == 0:
                            rebuilt.append(matched_cmd + part + "}")
                        else:
                            rebuilt.append(" " + part + " ")
                    out.append("".join(rebuilt))
                else:
                    out.append(expr[i:j])
                i = j
            else:
                out.append(expr[i])
                i += 1
        return "".join(out)

    expression = _split_inline_math_in_text(expression)

    # Unwrap nested formatting macros inside \text{...} (latex2mathml splits at the first '}').
    expression = re.sub(
        r"\\text\{\s*\\(texttt|textbf|textit|mathrm)\{((?:\\\{|\\\}|[^{}])*)\}\s*\}",
        r"\\\1{\2}",
        expression,
    )
    for _ in range(3):
        updated = re.sub(
            r"(\\text\{(?:\\\{|\\\}|[^{}])*?)\\(?:texttt|textbf|textit|emph|mathrm)\{((?:\\\{|\\\}|[^{}])*)\}",
            r"\1\2",
            expression,
        )
        if updated == expression:
            break
        expression = updated

    expression = re.sub(
        r"(\\(?:text|texttt|textbf|textit|mathrm|operatorname)\{)((?:\\\{|\\\}|[^{}])*)\}",
        _clean_text_arg,
        expression,
    )
    return expression


def html_text(value: str) -> str:
    return escape(value, quote=False)


def group_text(node) -> str:
    if node is None:
        return ""
    if isinstance(node, LatexGroupNode):
        return "".join(group_text(child) for child in node.nodelist)
    if isinstance(node, LatexCharsNode):
        return node.chars
    if isinstance(node, LatexSpecialsNode):
        return node.specials_chars or ""
    if isinstance(node, LatexMacroNode):
        if node.macroname in SYMBOL_MACROS:
            return SYMBOL_MACROS[node.macroname]
        return "".join(group_text(arg) for arg in getattr(node.nodeargd, "argnlist", []) if arg is not None)
    return "".join(group_text(child) for child in getattr(node, "nodelist", []) or [])


def extract_braced_option(options: str, key: str) -> str | None:
    match = re.search(rf"\b{re.escape(key)}\s*=\s*\{{", options)
    if not match:
        return None
    depth = 1
    index = match.end()
    while index < len(options) and depth > 0:
        if options[index] == "\\" and index + 1 < len(options):
            index += 2
            continue
        if options[index] == "{":
            depth += 1
        elif options[index] == "}":
            depth -= 1
        index += 1
    return options[match.end():index - 1] if depth == 0 else None


def slug(value: str) -> str:
    value = unicodedata.normalize("NFKC", value).lower()
    value = re.sub(r"[^\w\u3400-\u9fff]+", "-", value, flags=re.UNICODE).strip("-")
    return value[:70] or "section"


class LstlistingArgsParser(MacroStandardArgsParser):
    """Treat lstlisting bodies as verbatim so braces/comments in code never swallow following LaTeX."""

    def __init__(self):
        super().__init__(argspec="")

    def parse_args(self, w, pos, parsing_state=None):
        end_pos = w.s.find(r"\end{lstlisting}", pos)
        if end_pos == -1:
            raise ValueError(f"Cannot find matching \\end{{lstlisting}} from pos {pos}")
        length = end_pos - pos
        argd = ParsedVerbatimArgs(
            verbatim_chars_node=w.make_node(
                LatexCharsNode,
                parsing_state=parsing_state,
                chars=w.s[pos:end_pos],
                pos=pos,
                len=length,
            )
        )
        return (argd, pos, length)


class CmidruleArgsParser(MacroStandardArgsParser):
    """Consume optional booktabs (lr) trim specifier and mandatory {a-b} range."""

    def __init__(self):
        super().__init__(argspec="")

    def parse_args(self, w, pos, parsing_state=None):
        start = pos
        while pos < len(w.s) and w.s[pos] in " \t":
            pos += 1
        if pos < len(w.s) and w.s[pos] == "(":
            close = w.s.find(")", pos)
            if close != -1:
                pos = close + 1
        while pos < len(w.s) and w.s[pos] in " \t":
            pos += 1
        if pos < len(w.s) and w.s[pos] == "{":
            close = w.s.find("}", pos)
            if close != -1:
                pos = close + 1
        argd = ParsedVerbatimArgs(
            verbatim_chars_node=w.make_node(
                LatexCharsNode,
                parsing_state=parsing_state,
                chars=w.s[start:pos],
                pos=start,
                len=pos - start,
            )
        )
        return (argd, start, pos - start)


def make_context():
    context = get_default_latex_context_db()
    context.add_context_category(
        "learning-atlas-course",
        macros=[
            MacroSpec("section", MacroStandardArgsParser(argspec="*[{")),
            MacroSpec("subsection", MacroStandardArgsParser(argspec="*[{")),
            MacroSpec("subsubsection", MacroStandardArgsParser(argspec="*[{")),
            MacroSpec("paragraph", MacroStandardArgsParser(argspec="*[{")),
            MacroSpec("lecturefig", MacroStandardArgsParser(argspec="[{{")),
            MacroSpec("lectureanim", MacroStandardArgsParser(argspec="[{{{")),
            MacroSpec("includegraphics", MacroStandardArgsParser(argspec="[{")),
            MacroSpec("href", MacroStandardArgsParser(argspec="{{")),
            MacroSpec("url", MacroStandardArgsParser(argspec="{")),
            MacroSpec("nolinkurl", MacroStandardArgsParser(argspec="{")),
            MacroSpec("path", MacroStandardArgsParser(argspec="{")),
            MacroSpec("tcbset", MacroStandardArgsParser(argspec="{")),
            MacroSpec("setcounter", MacroStandardArgsParser(argspec="{{")),
            MacroSpec("samepage", MacroStandardArgsParser(argspec="")),
            MacroSpec("begingroup", MacroStandardArgsParser(argspec="")),
            MacroSpec("endgroup", MacroStandardArgsParser(argspec="")),
            MacroSpec("c", MacroStandardArgsParser(argspec="{")),
            MacroSpec("i", MacroStandardArgsParser(argspec="")),
            MacroSpec("textdollar", MacroStandardArgsParser(argspec="")),
            MacroSpec("checkmark", MacroStandardArgsParser(argspec="")),
            MacroSpec("caption", MacroStandardArgsParser(argspec="{")),
            MacroSpec("item", MacroStandardArgsParser(argspec="[")),
            MacroSpec("ref", MacroStandardArgsParser(argspec="{")),
            MacroSpec("eqref", MacroStandardArgsParser(argspec="{")),
            MacroSpec("string", MacroStandardArgsParser(argspec="")),
            MacroSpec("textrm", MacroStandardArgsParser(argspec="{")),
            MacroSpec("texorpdfstring", MacroStandardArgsParser(argspec="{{")),
            MacroSpec("setlength", MacroStandardArgsParser(argspec="{{")),
            MacroSpec("renewcommand", MacroStandardArgsParser(argspec="*{{")),
            MacroSpec("newcolumntype", MacroStandardArgsParser(argspec="{{")),
            MacroSpec("lstset", MacroStandardArgsParser(argspec="{")),
            MacroSpec("textsuperscript", MacroStandardArgsParser(argspec="{")),
            MacroSpec("textsubscript", MacroStandardArgsParser(argspec="{")),
            MacroSpec("textcircled", MacroStandardArgsParser(argspec="{")),
            MacroSpec("multicolumn", MacroStandardArgsParser(argspec="{{{")),
            MacroSpec("cmidrule", args_parser=CmidruleArgsParser()),
            MacroSpec("\\", MacroStandardArgsParser(argspec="*[")),
            MacroSpec("'", MacroStandardArgsParser(argspec="{")),
            MacroSpec('"', MacroStandardArgsParser(argspec="{")),
            MacroSpec("v", MacroStandardArgsParser(argspec="{")),
            MacroSpec("H", MacroStandardArgsParser(argspec="{")),
            MacroSpec("=", MacroStandardArgsParser(argspec="{")),
            MacroSpec("u", MacroStandardArgsParser(argspec="{")),
            MacroSpec("o", MacroStandardArgsParser(argspec="")),
            MacroSpec("l", MacroStandardArgsParser(argspec="")),
            MacroSpec("L", MacroStandardArgsParser(argspec="")),
            MacroSpec("P", MacroStandardArgsParser(argspec="")),
            MacroSpec("dag", MacroStandardArgsParser(argspec="")),
            MacroSpec("ddag", MacroStandardArgsParser(argspec="")),
            MacroSpec("textquoteleft", MacroStandardArgsParser(argspec="")),
            MacroSpec("textquoteright", MacroStandardArgsParser(argspec="")),
            MacroSpec("-", MacroStandardArgsParser(argspec="")),
            MacroSpec("textvisiblespace", MacroStandardArgsParser(argspec="")),
            MacroSpec("medskip", MacroStandardArgsParser(argspec="")),
            MacroSpec("bigskip", MacroStandardArgsParser(argspec="")),
            MacroSpec("smallskip", MacroStandardArgsParser(argspec="")),
            MacroSpec("quad", MacroStandardArgsParser(argspec="")),
            MacroSpec("qquad", MacroStandardArgsParser(argspec="")),
            MacroSpec(",", MacroStandardArgsParser(argspec="")),
            MacroSpec(";", MacroStandardArgsParser(argspec="")),
            MacroSpec(":", MacroStandardArgsParser(argspec="")),
            MacroSpec("!", MacroStandardArgsParser(argspec="")),
            MacroSpec(" ", MacroStandardArgsParser(argspec="")),
            MacroSpec("k", MacroStandardArgsParser(argspec="{")),
            MacroSpec("parbox", MacroStandardArgsParser(argspec="[{{")),
            MacroSpec("resizebox", MacroStandardArgsParser(argspec="{{{")),
            MacroSpec("textcolor", MacroStandardArgsParser(argspec="[{{")),
        ],
        environments=[
            EnvironmentSpec("importantbox", MacroStandardArgsParser(argspec="{")),
            EnvironmentSpec("knowledgebox", MacroStandardArgsParser(argspec="{")),
            EnvironmentSpec("warningbox", MacroStandardArgsParser(argspec="{")),
            EnvironmentSpec("tabularx", MacroStandardArgsParser(argspec="{{")),
            EnvironmentSpec("tabular*", MacroStandardArgsParser(argspec="{{")),
            EnvironmentSpec("table", MacroStandardArgsParser(argspec="[")),
            EnvironmentSpec("minipage", MacroStandardArgsParser(argspec="[{")),
            EnvironmentSpec("tikzpicture", MacroStandardArgsParser(argspec="[")),
            EnvironmentSpec("subfigure", MacroStandardArgsParser(argspec="[{")),
            EnvironmentSpec("tcolorbox", MacroStandardArgsParser(argspec="[")),
            EnvironmentSpec("lstlisting", args_parser=LstlistingArgsParser()),
        ],
        prepend=True,
    )
    return context


class ArticleRenderer:
    def __init__(
        self,
        lecture_number: int,
        source_dir: Path,
        output_root: Path,
        source: str,
        course_id: str = "cs336",
        course_spec: dict | None = None,
    ):
        self.course_id = course_id
        if course_spec is None:
            inferred_root = source_dir.parent.parent if source_dir.parent.name == "units" else source_dir.parent
            course_spec = resolve_course_spec(course_id, inferred_root)
        self.course_spec = course_spec
        self.lecture_number = lecture_number
        self.source_dir = source_dir
        self.figure_dir = source_dir / self.course_spec["figure_subpath"]
        self.animation_dir = source_dir / self.course_spec.get("animation_subpath", Path("notes/animations"))
        self.aux_path = source_dir / self.course_spec["aux_subpath"]
        self.output_root = output_root
        self.source = source
        self.output_root.mkdir(parents=True, exist_ok=True)
        self.asset_dir = output_root.parent.parent / "assets" / "courses" / course_id / f"lecture-{lecture_number:02d}" / "figures"
        self.asset_dir.mkdir(parents=True, exist_ok=True)
        self.animation_asset_dir = output_root.parent.parent / "assets" / "courses" / course_id / f"lecture-{lecture_number:02d}" / "animations"
        self.context = make_context()
        self.footnotes: list[str] = []
        self.figure_cache: dict[str, str] = {}
        self.animated_figures: set[str] = set()
        self.animation_cache: dict[str, str] = {}
        self.image_sizes: dict[str, tuple[int, int]] = {}
        self.toc: list[dict] = []
        self.unknown_macros: Counter[str] = Counter()
        self.stats = Counter({name: 0 for name in ("headings", "paragraphs", "equations", "figures", "inlineImages", "animations", "pdfFiguresConverted", "codeBlocks", "callouts", "tables", "lists", "subfigures")})
        self.heading_counts: Counter[str] = Counter()
        self.aux_labels = self._load_aux_labels()

    def _load_aux_labels(self) -> dict[str, str]:
        if not self.aux_path.is_file():
            return {}
        aux_text = self.aux_path.read_text(encoding="utf-8", errors="ignore")
        return dict(re.findall(r"\\newlabel\{([^}]+)\}\{\{([^}]*)\}", aux_text))

    def parse(self):
        nodes, _, _ = LatexWalker(self.source, latex_context=self.context).get_latex_nodes()
        return nodes

    @staticmethod
    def node_end(node) -> int:
        end = node.pos + node.len
        if isinstance(node, LatexMacroNode):
            for arg in getattr(getattr(node, "nodeargd", None), "argnlist", []) or []:
                if arg is not None:
                    end = max(end, arg.pos + arg.len)
        if isinstance(node, LatexEnvironmentNode):
            for arg in getattr(getattr(node, "nodeargd", None), "argnlist", []) or []:
                if arg is not None:
                    end = max(end, arg.pos + arg.len)
        return end

    @staticmethod
    def group_arg(node, index: int = 0):
        args = getattr(getattr(node, "nodeargd", None), "argnlist", []) or []
        present = [arg for arg in args if arg is not None]
        return present[index] if len(present) > index else None

    def heading(self, node):
        args = [arg for arg in getattr(node.nodeargd, "argnlist", []) if arg is not None]
        if not args:
            return ""
        return self.render_inline(args[-1].nodelist if isinstance(args[-1], LatexGroupNode) else [args[-1]])

    def heading_id(self, title: str, level: int) -> str:
        self.heading_counts[str(level)] += 1
        index = len(self.toc) + 1
        return f"lecture-{self.lecture_number:02d}-heading-{index:03d}-{slug(title)}"

    def render_mathml(self, expression: str, display: bool, env_name: str | None = None) -> str:
        normalized = normalize_math_latex(expression, env_name=env_name)
        converted = convert(normalized, display="block" if display else "inline")
        converted = re.sub(
            r"(<mtext\b[^>]*>)(.*?)(</mtext>)",
            lambda m: (
                m.group(1)
                + re.sub(r"&(?!#?\w+;)", "&amp;", m.group(2)).replace("<", "&lt;").replace(">", "&gt;")
                + m.group(3)
            ),
            converted,
            flags=re.S,
        )
        root = ET.fromstring(converted)
        root.set("aria-label", re.sub(r"\s+", " ", expression).strip()[:500])
        ET.register_namespace("", "http://www.w3.org/1998/Math/MathML")
        rendered = ET.tostring(root, encoding="unicode")
        self.stats["equations"] += 1
        if display:
            return f'<figure class="course-math-display" tabindex="0">{rendered}</figure>'
        return f'<span class="course-math-inline">{rendered}</span>'

    def math_markup(self, node) -> str:
        raw = self.source[node.pos:node.pos + node.len]
        opening, closing = node.delimiters
        expression = raw[len(opening):-len(closing)] if opening and closing else raw
        return self.render_mathml(expression, display=node.displaytype == "display")

    def render_tikzpicture(self, node) -> str:
        raw = self.source[node.pos:node.pos + node.len]
        digest = hashlib.sha1(raw.encode("utf-8")).hexdigest()[:8]
        output_name = f"tikz-{digest}.webp"
        destination = self.asset_dir / output_name
        destination.parent.mkdir(parents=True, exist_ok=True)
        relative = f"./assets/courses/{self.course_id}/lecture-{self.lecture_number:02d}/figures/{output_name}"
        if relative not in self.image_sizes:
            with tempfile.TemporaryDirectory(prefix="atlas-course-tikz-") as temp_dir:
                temp_dir = Path(temp_dir)
                tex_doc = (
                    "\\documentclass[border=6pt]{standalone}\n"
                    "\\usepackage[fontset=fandol]{ctex}\n"
                    "\\usepackage{amsmath,amssymb}\n"
                    "\\usepackage{tikz}\n"
                    "\\usetikzlibrary{arrows.meta,positioning,calc,shapes,shapes.geometric,fit,backgrounds,decorations.pathreplacing}\n"
                    "\\begin{document}\n"
                    f"{raw}\n"
                    "\\end{document}\n"
                )
                tex_path = temp_dir / "diagram.tex"
                tex_path.write_text(tex_doc, encoding="utf-8")
                subprocess.run(
                    ["xelatex", "-interaction=nonstopmode", "-halt-on-error", "diagram.tex"],
                    cwd=temp_dir, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE,
                )
                prefix = temp_dir / "diagram"
                subprocess.run(
                    ["pdftoppm", "-f", "1", "-l", "1", "-singlefile", "-png", "-r", "240", str(temp_dir / "diagram.pdf"), str(prefix)],
                    check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE,
                )
                subprocess.run(
                    ["convert", str(prefix.with_suffix(".png")), "-auto-orient", "-strip", "-resize", f"{MAX_IMAGE_EDGE}x{MAX_IMAGE_EDGE}>", "-quality", str(WEBP_QUALITY), str(destination)],
                    check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE,
                )
            size = subprocess.check_output(["identify", "-format", "%w %h", str(destination)], text=True).split()
            self.image_sizes[relative] = (int(size[0]), int(size[1]))
            self.stats["figures"] += 1
        width, height = self.image_sizes[relative]
        self.stats["inlineImages"] += 1
        return f'<img class="course-source-image" src="{escape(relative, quote=True)}" alt="课程示意图" width="{width}" height="{height}" loading="lazy">'

    def convert_figure(self, value: str, *, count_as_figure: bool = True) -> str:
        name = value.strip().strip('"').strip("'")
        name = re.sub(r"\\(?:detokenize|protect)\s*", "", name)
        name = name.removeprefix("./")
        if name.startswith("notes/figures/"):
            name = name[len("notes/figures/"):]
        elif name.startswith("figures/"):
            name = name[len("figures/"):]
        source_file = (self.figure_dir / name).resolve()
        if not source_file.is_file():
            raise FileNotFoundError(f"Lecture {self.lecture_number:02d}: referenced figure not found: {source_file}")
        source_key = str(source_file)
        if source_key in self.figure_cache:
            return self.figure_cache[source_key]

        # Preserve animated WebP figures for Web when the source is an animated WebP
        # or when a sibling animated <stem>.webp accompanies a static PDF fallback (e.g. PNG).
        def _is_animated_webp(path: Path) -> bool:
            if not path.is_file() or path.suffix.lower() != ".webp":
                return False
            head = path.read_bytes()[:128]
            return head[:4] == b"RIFF" and head[8:12] == b"WEBP" and b"ANIM" in head

        animated_source: Path | None = None
        if _is_animated_webp(source_file):
            animated_source = source_file
        else:
            sibling_webp = source_file.with_suffix(".webp")
            if _is_animated_webp(sibling_webp):
                animated_source = sibling_webp

        payload_source = animated_source or source_file
        digest = hashlib.sha1(payload_source.read_bytes()).hexdigest()[:8]
        output_name = f"{slug(source_file.stem)}-{digest}.webp"
        destination = self.asset_dir / output_name
        destination.parent.mkdir(parents=True, exist_ok=True)

        if animated_source is not None:
            shutil.copy2(animated_source, destination)
        else:
            with tempfile.TemporaryDirectory(prefix="atlas-course-figure-") as temp_dir:
                temp_dir = Path(temp_dir)
                image_input = source_file
                if source_file.suffix.lower() == ".pdf":
                    prefix = temp_dir / "page"
                    subprocess.run(
                        ["pdftoppm", "-f", "1", "-l", "1", "-singlefile", "-png", "-scale-to", str(MAX_IMAGE_EDGE), str(source_file), str(prefix)],
                        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE,
                    )
                    image_input = prefix.with_suffix(".png")
                    self.stats["pdfFiguresConverted"] += 1
                subprocess.run(
                    ["convert", str(image_input), "-auto-orient", "-strip", "-resize", f"{MAX_IMAGE_EDGE}x{MAX_IMAGE_EDGE}>", "-quality", str(WEBP_QUALITY), str(destination)],
                    check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE,
                )

        relative = f"./assets/courses/{self.course_id}/lecture-{self.lecture_number:02d}/figures/{output_name}"
        size_lines = subprocess.check_output(["identify", "-format", "%w %h\n", str(destination)], text=True).strip().splitlines()
        size = size_lines[0].split()
        self.image_sizes[relative] = (int(size[0]), int(size[1]))
        if animated_source is not None:
            self.animated_figures.add(relative)
        self.figure_cache[source_key] = relative
        if count_as_figure:
            self.stats["figures"] += 1
        return relative

    def convert_animation(self, value: str) -> tuple[str, str]:
        name = value.strip().strip('"').strip("'")
        name = re.sub(r"\\(?:detokenize|protect)\s*", "", name)
        name = name.removeprefix("./")
        if name.startswith("notes/animations/"):
            name = name[len("notes/animations/"):]
        elif name.startswith("animations/"):
            name = name[len("animations/"):]
        source_file = (self.animation_dir / name).resolve()
        if not source_file.is_file():
            raise FileNotFoundError(f"Lecture {self.lecture_number:02d}: referenced animation not found: {source_file}")
        ext = source_file.suffix.lower()
        if ext not in {".mp4", ".webm"}:
            raise ValueError(f"Lecture {self.lecture_number:02d}: unsupported animation format {ext!r}: {source_file}")
        head = source_file.read_bytes()[:16]
        is_mp4 = len(head) >= 12 and head[4:8] == b"ftyp"
        is_webm = len(head) >= 4 and head[:4] == b"\x1a\x45\xdf\xa3"
        if not (is_mp4 or is_webm):
            raise ValueError(f"Lecture {self.lecture_number:02d}: invalid MP4/WebM header: {source_file}")
        size_bytes = source_file.stat().st_size
        if size_bytes > MAX_ANIMATION_BYTES:
            raise ValueError(
                f"Lecture {self.lecture_number:02d}: animation exceeds {MAX_ANIMATION_BYTES / (1024 * 1024):.1f} MB limit "
                f"({size_bytes / (1024 * 1024):.2f} MB): {source_file}"
            )
        mime = "video/webm" if ext == ".webm" else "video/mp4"
        source_key = str(source_file)
        if source_key in self.animation_cache:
            return self.animation_cache[source_key], mime

        digest = hashlib.sha1(source_file.read_bytes()).hexdigest()[:8]
        output_name = f"{slug(source_file.stem)}-{digest}{ext}"
        destination = self.animation_asset_dir / output_name
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source_file, destination)
        relative = f"./assets/courses/{self.course_id}/lecture-{self.lecture_number:02d}/animations/{output_name}"
        self.animation_cache[source_key] = relative
        return relative, mime

    def render_inline_text(self, text: str) -> str:
        previous = self.source
        self.source = text
        try:
            nodes, _, _ = LatexWalker(text, latex_context=self.context).get_latex_nodes()
            return self.render_inline(nodes)
        finally:
            self.source = previous

    def render_inline(self, nodes) -> str:
        output: list[str] = []
        consumed_until = -1
        literal_next = False
        for node in nodes:
            if node.pos < consumed_until:
                continue
            consumed_until = self.node_end(node)
            if isinstance(node, LatexCommentNode):
                continue
            if isinstance(node, LatexMacroNode) and node.macroname == "string":
                literal_next = True
                continue
            if isinstance(node, LatexCharsNode):
                literal_next = False
                output.append(html_text(re.sub(r"[\r\n]+", " ", node.chars)))
            elif isinstance(node, LatexMathNode):
                literal_next = False
                output.append(self.math_markup(node))
            elif isinstance(node, LatexSpecialsNode):
                specials = node.specials_chars or ""
                if literal_next:
                    literal_next = False
                    output.append(html_text(specials))
                else:
                    replacements = {"``": "“", "''": "”", "~": "\u00a0", "---": "—", "--": "–"}
                    output.append(html_text(replacements.get(specials, specials)))
            elif isinstance(node, LatexGroupNode):
                literal_next = False
                output.append(self.render_inline(node.nodelist))
            elif isinstance(node, LatexMacroNode):
                literal_next = False
                rendered, is_block = self.render_macro(node)
                output.append(re.sub(r"</?p>", "", rendered) if is_block else rendered)
            elif isinstance(node, LatexEnvironmentNode):
                literal_next = False
                output.append(self.environment_body(node))
        return "".join(output).strip()

    def render_flow(self, nodes) -> str:
        output: list[str] = []
        inline: list[str] = []
        consumed_until = -1

        def flush():
            text = "".join(inline).strip()
            inline.clear()
            if text:
                output.append(f"<p>{text}</p>")

        for node in nodes:
            if node.pos < consumed_until:
                continue
            consumed_until = self.node_end(node)
            if isinstance(node, (LatexCommentNode,)):
                continue
            if isinstance(node, LatexCharsNode):
                chunks = re.split(r"\n[ \t]*\n(?:[ \t]*\n)*", node.chars)
                for index, chunk in enumerate(chunks):
                    if chunk.strip():
                        inline.append(html_text(re.sub(r"[\r\n]+", " ", chunk)))
                    if index < len(chunks) - 1:
                        flush()
                continue
            if isinstance(node, LatexMathNode):
                math = self.math_markup(node)
                if node.displaytype == "display":
                    flush()
                    output.append(math)
                else:
                    inline.append(math)
                continue
            if isinstance(node, LatexMacroNode) and node.macroname in HEADING_COMMANDS:
                flush()
                output.append(self.render_heading(node))
                continue
            rendered, block = self.render_node(node)
            if block:
                flush()
                if rendered:
                    output.append(rendered)
            elif rendered:
                inline.append(rendered)
        flush()
        return "\n".join(output)

    def render_heading(self, node) -> str:
        level = HEADING_COMMANDS[node.macroname]
        title = self.heading(node)
        plain_title = unescape(re.sub(r"<[^>]+>", "", title))
        identity = self.heading_id(plain_title, level)
        self.toc.append({"id": identity, "title": plain_title, "level": level})
        self.stats["headings"] += 1
        return f'<h{level} id="{identity}" class="course-source-heading">{title}</h{level}>'

    def render_list(self, node) -> str:
        ordered = node.environmentname == "enumerate"
        description = node.environmentname == "description"
        tag = "dl" if description else ("ol" if ordered else "ul")
        items: list[tuple[object | None, list]] = []
        current: list = []
        label = None
        for child in node.nodelist or []:
            if isinstance(child, LatexMacroNode) and child.macroname == "item":
                if current or label is not None:
                    items.append((label, current))
                label = self.group_arg(child, 0)
                current = []
            else:
                current.append(child)
        if current or label is not None:
            items.append((label, current))
        rendered = []
        for item_label, children in items:
            if not any((isinstance(child, LatexCharsNode) and child.chars.strip()) or not isinstance(child, LatexCharsNode) for child in children) and item_label is None:
                continue
            body = self.render_flow(children)
            if description:
                rendered.append(f"<dt>{self.render_inline(item_label.nodelist) if item_label else ''}</dt><dd>{body}</dd>")
            else:
                rendered.append(f"<li>{body}</li>")
        self.stats["lists"] += 1
        return f'<{tag} class="course-{node.environmentname}">{"".join(rendered)}</{tag}>'

    def render_table(self, node) -> str:
        rows: list[list[list]] = [[]]
        cell: list = []
        for child in node.nodelist or []:
            if isinstance(child, LatexSpecialsNode) and child.specials_chars == "&":
                rows[-1].append(cell)
                cell = []
            elif isinstance(child, LatexMacroNode) and child.macroname in {"\\", "tabularnewline"}:
                rows[-1].append(cell)
                cell = []
                rows.append([])
            elif isinstance(child, LatexMacroNode) and child.macroname in {"toprule", "midrule", "bottomrule", "hline", "cmidrule", "cline", "addlinespace"}:
                continue
            else:
                cell.append(child)
        if cell:
            rows[-1].append(cell)
        rendered_rows = []
        for row in rows:
            if not row:
                continue
            rendered_cells: list[tuple[int, str]] = []
            for parts in row:
                meaningful = [
                    p for p in parts
                    if not isinstance(p, LatexCommentNode)
                    and not (isinstance(p, LatexCharsNode) and not p.chars.strip())
                    and not (isinstance(p, LatexMacroNode) and p.macroname in IGNORED_MACROS)
                ]
                if len(meaningful) == 1 and isinstance(meaningful[0], LatexMacroNode) and meaningful[0].macroname == "multicolumn":
                    mc_args = [a for a in getattr(getattr(meaningful[0], "nodeargd", None), "argnlist", []) or [] if a is not None]
                    span_raw = group_text(mc_args[0]).strip() if len(mc_args) >= 1 else "1"
                    colspan = int(span_raw) if span_raw.isdigit() and int(span_raw) > 1 else 1
                    content_node = mc_args[2] if len(mc_args) >= 3 else None
                    cell_html = self.render_inline(content_node.nodelist if isinstance(content_node, LatexGroupNode) else ([content_node] if content_node else []))
                    rendered_cells.append((colspan, cell_html))
                else:
                    rendered_cells.append((1, self.render_inline(parts)))
            if not any(cell_html.strip() for _, cell_html in rendered_cells):
                continue
            tag = "th" if not rendered_rows else "td"
            cells = "".join(
                f'<{tag}{f" colspan=\"{colspan}\"" if colspan > 1 else ""}>{cell_html}</{tag}>'
                for colspan, cell_html in rendered_cells
            )
            rendered_rows.append(f"<tr>{cells}</tr>")
        if not rendered_rows:
            return ""
        self.stats["tables"] += 1
        return f'<div class="course-table-wrap"><table class="course-source-table"><tbody>{"".join(rendered_rows)}</tbody></table></div>'

    def environment_body(self, node) -> str:
        args = [arg for arg in getattr(getattr(node, "nodeargd", None), "argnlist", []) or [] if arg is not None]
        title = self.render_inline(args[0].nodelist) if args and isinstance(args[0], LatexGroupNode) else ""
        env = node.environmentname
        if env in {"itemize", "enumerate", "description"}:
            return self.render_list(node)
        if env in {"importantbox", "knowledgebox", "warningbox", "tcolorbox"}:
            body = self.render_flow(node.nodelist or [])
            option_text = group_text(args[0]) if args and not title else ""
            if env == "tcolorbox":
                raw_title = extract_braced_option(option_text, "title")
                title = self.render_inline_text(raw_title) if raw_title is not None else "重点说明"
            style = {"importantbox": "important", "knowledgebox": "knowledge", "warningbox": "warning", "tcolorbox": "note"}[env]
            self.stats["callouts"] += 1
            return f'<aside class="course-source-callout {style}"><h4>{title or "重点说明"}</h4>{body}</aside>'
        if env == "quote":
            body = self.render_flow(node.nodelist or [])
            return f'<blockquote class="course-quote">{body}</blockquote>'
        if env in {"tabular", "tabularx", "tabular*"}:
            return self.render_table(node)
        if env == "table":
            body = self.render_flow(node.nodelist or [])
            return f'<figure class="course-table-figure">{body}</figure>'
        if env == "minipage":
            body = self.render_flow(node.nodelist or [])
            return f'<div class="course-minipage">{body}</div>'
        if env == "tikzpicture":
            return self.render_tikzpicture(node)
        if env == "lstlisting":
            return self.render_listing(node)
        if env == "subfigure":
            body = self.render_flow(node.nodelist or [])
            self.stats["subfigures"] += 1
            return f'<div class="course-subfigure">{body}</div>'
        if env == "figure":
            body = self.render_flow(node.nodelist or [])
            return f'<figure class="course-figure-group">{body}</figure>'
        if env == "center":
            body = self.render_flow(node.nodelist or [])
            return f'<div class="course-centered">{body}</div>'
        if env in MATH_ENVIRONMENTS or env in {"cases", "bmatrix", "pmatrix", "aligned", "array"}:
            return self.math_environment(node)
        if env in {"titlepage", "document", "samepage"}:
            body = self.render_flow(node.nodelist or [])
            return body
        body = self.render_flow(node.nodelist or [])
        self.stats[f"env:{env}"] += 1
        return f'<div class="course-source-environment" data-environment="{escape(env, quote=True)}">{body}</div>'

    def render_listing(self, node) -> str:
        raw = self.source[node.pos:node.pos + node.len]
        match = re.match(r"\\begin\{lstlisting\}(?:\[([^\]]*)\])?", raw, re.S)
        if not match:
            raise ValueError(f"Malformed lstlisting in lecture {self.lecture_number:02d}")
        close = raw.rfind(r"\end{lstlisting}")
        code = raw[match.end():close].strip("\r\n")
        options = match.group(1) or ""
        lang = re.search(r"language\s*=\s*([\w+-]+)", options)
        raw_caption = extract_braced_option(options, "caption")
        language = (lang.group(1) if lang else "text").lower()
        caption = f'<div class="course-code-caption">{self.render_inline_text(raw_caption)}</div>' if raw_caption is not None else ""
        self.stats["codeBlocks"] += 1
        return f'<figure class="course-code-block">{caption}<pre><code class="language-{escape(language, quote=True)}">{html_text(code)}</code></pre></figure>'

    def math_environment(self, node) -> str:
        raw = self.source[node.pos:node.pos + node.len]
        begin = re.match(r"\\begin\{[^}]+\}", raw)
        end = raw.rfind(r"\end{")
        expression = raw[begin.end():end] if begin and end >= 0 else raw
        return self.render_mathml(expression, display=True, env_name=node.environmentname)

    def render_macro(self, node):
        name = node.macroname
        args = [arg for arg in getattr(getattr(node, "nodeargd", None), "argnlist", []) or [] if arg is not None]
        def arg_markup(index: int) -> str:
            if len(args) <= index:
                return ""
            arg = args[index]
            return self.render_inline(arg.nodelist if isinstance(arg, LatexGroupNode) else [arg])

        if name in HEADING_COMMANDS:
            return self.render_heading(node), True
        if name == "lecturefig":
            width_arg = args[0] if len(args) >= 3 else None
            file_arg = args[-2] if len(args) >= 2 else None
            caption_arg = args[-1] if len(args) >= 1 else None
            file_name = group_text(file_arg)
            caption = self.render_inline(caption_arg.nodelist) if isinstance(caption_arg, LatexGroupNode) else html_text(group_text(caption_arg))
            src = self.convert_figure(file_name)
            self.stats["inlineImages"] += 1
            caption_text = unescape(re.sub(r"<[^>]+>", "", caption))
            width, height = self.image_sizes[src]
            fig_classes = ["course-source-figure"]
            if width_arg is not None:
                width_spec = self.source[width_arg.pos:width_arg.pos + width_arg.len].strip()
                m_w = re.search(r"(0?\.\d+|1(?:\.0+)?)\s*\\(?:textwidth|linewidth|columnwidth)", width_spec)
                if m_w:
                    pct = max(45, min(100, int(round(float(m_w.group(1)) * 20) * 5)))
                    if src in self.animated_figures and height > 0 and (width / height) < 1.25 and pct > 50:
                        pct = 50
                    if pct < 95:
                        fig_classes.append(f"fig-w-{pct}")
            return f'<figure class="{" ".join(fig_classes)}"><img src="{escape(src, quote=True)}" alt="{escape(caption_text, quote=True)}" width="{width}" height="{height}" loading="lazy"><figcaption>{caption}</figcaption></figure>', True
        if name == "lectureanim":
            if len(args) < 3:
                raise ValueError(f"Malformed \\lectureanim in lecture {self.lecture_number:02d}")
            width_arg = args[0] if len(args) >= 4 else None
            poster_arg, video_arg, caption_arg = args[-3], args[-2], args[-1]
            poster_name = group_text(poster_arg)
            video_name = group_text(video_arg)
            caption = self.render_inline(caption_arg.nodelist) if isinstance(caption_arg, LatexGroupNode) else html_text(group_text(caption_arg))
            poster_src = self.convert_figure(poster_name, count_as_figure=False)
            video_src, mime = self.convert_animation(video_name)
            self.stats["animations"] += 1
            caption_text = unescape(re.sub(r"<[^>]+>", "", caption))
            width, height = self.image_sizes[poster_src]
            anim_classes = ["course-animation-figure"]
            if width_arg is not None:
                width_spec = self.source[width_arg.pos:width_arg.pos + width_arg.len].strip()
                m_w = re.search(r"(0?\.\d+|1(?:\.0+)?)\s*\\(?:textwidth|linewidth|columnwidth)", width_spec)
                if m_w:
                    pct = max(45, min(100, int(round(float(m_w.group(1)) * 20) * 5)))
                    if pct <= 75:
                        anim_classes.append(f"fig-w-{pct}")
            return (
                f'<figure class="{" ".join(anim_classes)}">'
                '<div class="course-animation-stage">'
                f'<video class="course-animation-video" controls loop muted playsinline preload="metadata" poster="{escape(poster_src, quote=True)}" width="{width}" height="{height}" aria-label="{escape(caption_text, quote=True)}">'
                f'<source src="{escape(video_src, quote=True)}" type="{escape(mime, quote=True)}">'
                '</video>'
                '<span class="course-animation-badge" aria-hidden="true">动态演示</span>'
                '</div>'
                f'<figcaption>{caption}</figcaption>'
                '</figure>'
            ), True
        if name == "includegraphics":
            return self.image_markup(node), True
        if name == "footnote":
            content = args[-1] if args else None
            if content is None:
                return "", False
            index = len(self.footnotes) + 1
            identity = f"course-footnote-{self.lecture_number:02d}-{index}"
            ref_id = f"course-footnote-ref-{self.lecture_number:02d}-{index}"
            # Escape HTML attributes so Python 3.12 does not decode &sect in &section.
            if self.course_spec["legacy_footnote_route"]:
                route_raw = f"#courses?lecture=lecture-{self.lecture_number:02d}&section="
            else:
                route_raw = f"#courses?course={self.course_id}&lecture=lecture-{self.lecture_number:02d}&section="
            route_prefix = escape(route_raw, quote=True)
            body = self.render_inline(content.nodelist if isinstance(content, LatexGroupNode) else [content])
            self.footnotes.append(f'<li id="{identity}">{body}<a class="course-footnote-back" href="{route_prefix}{ref_id}" aria-label="返回正文">↩</a></li>')
            return f'<sup class="course-footnote-ref" id="{ref_id}"><a href="{route_prefix}{identity}">{index}</a></sup>', False
        if name == "href" and len(args) >= 2:
            url = group_text(args[0]).strip()
            if not re.match(r"^(https?://|mailto:)", url, re.I):
                return arg_markup(1), False
            return f'<a href="{escape(url, quote=True)}" target="_blank" rel="noopener noreferrer">{arg_markup(1)}</a>', False
        if name in {"url", "nolinkurl", "path"} and args:
            url = group_text(args[-1]).strip()
            shown = html_text(url)
            if name == "url" and re.match(r"^https?://", url, re.I):
                return f'<a href="{escape(url, quote=True)}" target="_blank" rel="noopener noreferrer">{shown}</a>', False
            return f'<code>{shown}</code>', False
        if name == "ref" and args:
            label = group_text(args[-1]).strip()
            resolved = self.aux_labels.get(label, "")
            return html_text(resolved), False
        if name == "eqref" and args:
            label = group_text(args[-1]).strip()
            resolved = self.aux_labels.get(label, "")
            return html_text(f"({resolved})" if resolved else ""), False
        if name == "string":
            return "", False
        if name == "texorpdfstring" and args:
            return arg_markup(0), False
        if name in ACCENT_MAPS and args:
            char = group_text(args[-1]).strip()
            return html_text(ACCENT_MAPS[name].get(char, char)), False
        if name == "textcircled" and args:
            inner = group_text(args[-1]).strip()
            circled = {"0": "⓪", **{str(i): chr(0x2460 + i - 1) for i in range(1, 21)}}
            return html_text(circled.get(inner, f"({inner})")), False
        wrappers = {"textbf": "strong", "bf": "strong", "emph": "em", "textit": "em", "texttt": "code", "verb": "code", "underline": "u", "textsc": "span", "textrm": "span", "mbox": "span", "text": "span", "ensuremath": "span", "textsuperscript": "sup", "textsubscript": "sub"}
        if name == "multicolumn" and len(args) >= 3:
            return arg_markup(2), False
        if name == "parbox" and args:
            return f"<span>{arg_markup(len(args)-1)}</span>", False
        if name == "textcolor" and args:
            return f"<span>{arg_markup(len(args)-1)}</span>", False
        if name == "resizebox" and args:
            last = args[-1]
            if isinstance(last, LatexGroupNode):
                return self.render_flow(last.nodelist), True
            return arg_markup(len(args)-1), False
        if name in wrappers and args:
            tag = wrappers[name]
            klass = ' class="course-small-caps"' if name == "textsc" else ""
            return f"<{tag}{klass}>{arg_markup(len(args)-1)}</{tag}>", False
        if name == "caption" and args:
            return f'<figcaption>{arg_markup(len(args)-1)}</figcaption>', True
        if name == "par":
            return "", True
        if name in {"\\", "newline", "linebreak"}:
            return "<br>", False
        if name in SYMBOL_MACROS:
            return html_text(SYMBOL_MACROS[name]), False
        if name in IGNORED_MACROS or name in {"item", "centering"}:
            return "", False
        self.unknown_macros[name] += 1
        if args:
            return "".join(arg_markup(index) for index in range(len(args))), False
        return f'<code class="course-unmapped-macro">\\{html_text(name)}</code>', False

    def image_markup(self, node) -> str:
        args = [arg for arg in getattr(getattr(node, "nodeargd", None), "argnlist", []) or [] if arg is not None]
        if not args:
            raise ValueError(f"includegraphics without a path in lecture {self.lecture_number:02d}")
        file_name = group_text(args[-1])
        src = self.convert_figure(file_name)
        alt = Path(file_name).name
        width, height = self.image_sizes[src]
        self.stats["inlineImages"] += 1
        return f'<img class="course-source-image" src="{escape(src, quote=True)}" alt="{escape(alt, quote=True)}" width="{width}" height="{height}" loading="lazy">'

    @classmethod
    def _group_has_block(cls, nodes) -> bool:
        for child in nodes:
            if isinstance(child, LatexEnvironmentNode):
                return True
            if isinstance(child, LatexMathNode) and child.displaytype == "display":
                return True
            if isinstance(child, LatexMacroNode) and child.macroname in (
                set(HEADING_COMMANDS) | {"lecturefig", "lectureanim", "includegraphics", "caption", "par"}
            ):
                return True
            if isinstance(child, LatexGroupNode) and cls._group_has_block(child.nodelist or []):
                return True
        return False

    def render_node(self, node):
        if isinstance(node, LatexCommentNode):
            return "", False
        if isinstance(node, LatexCharsNode):
            return html_text(re.sub(r"[\r\n]+", " ", node.chars)), False
        if isinstance(node, LatexSpecialsNode):
            specials = node.specials_chars or ""
            replacements = {"``": "“", "''": "”", "~": "\u00a0", "---": "—", "--": "–", "\\&": "&"}
            return html_text(replacements.get(specials, specials)), False
        if isinstance(node, LatexGroupNode):
            if self._group_has_block(node.nodelist or []):
                return self.render_flow(node.nodelist), True
            return self.render_inline(node.nodelist), False
        if isinstance(node, LatexMathNode):
            return self.math_markup(node), node.displaytype == "display"
        if isinstance(node, LatexMacroNode):
            return self.render_macro(node)
        if isinstance(node, LatexEnvironmentNode):
            return self.environment_body(node), True
        return "", False

    def render_document(self, nodes) -> str:
        output: list[str] = []
        inline: list[str] = []
        section_stack: list[int] = []
        consumed_until = -1

        def flush():
            text = "".join(inline).strip()
            inline.clear()
            if text:
                output.append(f"<p>{text}</p>")
                self.stats["paragraphs"] += 1

        for node in nodes:
            if node.pos < consumed_until:
                continue
            consumed_until = self.node_end(node)
            if isinstance(node, LatexCharsNode):
                chunks = re.split(r"\n[ \t]*\n(?:[ \t]*\n)*", node.chars)
                for index, chunk in enumerate(chunks):
                    if chunk.strip():
                        inline.append(html_text(re.sub(r"[\r\n]+", " ", chunk)))
                    if index < len(chunks) - 1:
                        flush()
                continue
            if isinstance(node, LatexMacroNode) and node.macroname in HEADING_COMMANDS:
                flush()
                level = HEADING_COMMANDS[node.macroname]
                while section_stack and section_stack[-1] >= level:
                    output.append("</section>")
                    section_stack.pop()
                title = self.heading(node)
                plain_title = unescape(re.sub(r"<[^>]+>", "", title))
                identity = self.heading_id(plain_title, level)
                self.toc.append({"id": identity, "title": plain_title, "level": level})
                output.append(f'<section class="course-source-section level-{level}" id="{identity}"><h{level}>{title}</h{level}>')
                section_stack.append(level)
                self.stats["headings"] += 1
                continue
            rendered, block = self.render_node(node)
            if block:
                flush()
                if rendered:
                    output.append(rendered)
            elif rendered:
                inline.append(rendered)
        flush()
        while section_stack:
            output.append("</section>")
            section_stack.pop()

        if self.footnotes:
            output.append('<section class="course-footnotes" id="course-footnotes"><h3>脚注与参考资料</h3><ol>')
            output.extend(self.footnotes)
            output.append("</ol></section>")
        return "\n".join(output)


class VisibleTextParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts: list[str] = []

    def handle_data(self, data):
        if data.strip():
            self.parts.append(data)

    def handle_starttag(self, tag, attrs):
        if tag in {"img", "math"}:
            attrs = dict(attrs)
            label = attrs.get("alt") or attrs.get("aria-label")
            if label:
                self.parts.append(label)


def source_body(
    lecture_dir: Path,
    number: int,
    course_id: str = "cs336",
    course_spec: dict | None = None,
) -> str:
    if course_spec is None:
        if (lecture_dir / "notes").is_dir() or lecture_dir.parent.name == "units":
            spec = resolve_course_spec(course_id, lecture_dir.parent.parent if lecture_dir.parent.name == "units" else None, layout="lecture-scribe")
        else:
            spec = resolve_course_spec(course_id)
    else:
        spec = course_spec
    primary, fallback = spec["body_candidates"]
    content = lecture_dir / primary
    if content.is_file():
        return content.read_text(encoding="utf-8")
    notes = (lecture_dir / fallback).read_text(encoding="utf-8")
    match = re.search(r"\\tableofcontents(?:\s*\\newpage)?", notes)
    if not match:
        raise ValueError(f"Lecture {number:02d} has no table-of-contents/body boundary")
    return notes[match.end():].split(r"\end{document}", 1)[0]


def main_source_dir(
    number: int,
    source_root: Path,
    course_id: str = "cs336",
    layout: str = "auto",
    course_spec: dict | None = None,
) -> Path:
    spec = course_spec or resolve_course_spec(course_id, source_root, layout=layout)
    if spec.get("layout") == "lecture-scribe":
        declared = _read_course_yaml_units(source_root).get(number)
        if declared is not None and declared.is_dir():
            return declared
    pattern = spec["dir_glob"].format(number=number)
    matches = sorted(path for path in source_root.glob(pattern) if path.is_dir())
    if not matches and spec.get("layout") == "lecture-scribe":
        fallback_pattern = f"units/{number}_*"
        if fallback_pattern != pattern:
            matches = sorted(path for path in source_root.glob(fallback_pattern) if path.is_dir())
    if len(matches) != 1 or not matches[0].is_dir():
        raise FileNotFoundError(f"Expected one lecture directory for {course_id} {number:02d} ({pattern}), found {len(matches)}")
    return matches[0]


def build_lecture(
    lecture: dict,
    output_root: Path,
    source_root: Path,
    course_id: str = "cs336",
    layout: str = "auto",
) -> dict:
    number = lecture["number"]
    spec = resolve_course_spec(course_id, source_root, layout=layout)
    source_dir = main_source_dir(number, source_root, course_id=course_id, layout=layout, course_spec=spec)
    output_dir = output_root / f"lecture-{number:02d}.html"
    renderer = ArticleRenderer(
        number,
        source_dir,
        output_root,
        source_body(source_dir, number, course_id=course_id, course_spec=spec),
        course_id=course_id,
        course_spec=spec,
    )
    nodes = renderer.parse()
    document = renderer.render_document(nodes)
    if not renderer.toc:
        raise ValueError(f"Lecture {number:02d}: no section headings parsed")

    output_dir.parent.mkdir(parents=True, exist_ok=True)
    output_dir.write_text(document + "\n", encoding="utf-8")
    text_parser = VisibleTextParser()
    text_parser.feed(document)
    visible_text = re.sub(r"\s+", " ", " ".join(text_parser.parts)).strip()
    record = {
        "lectureId": lecture["id"],
        "file": f"./course-articles/{course_id}/{output_dir.name}",
        "toc": renderer.toc,
        "searchText": visible_text,
        "htmlBytes": output_dir.stat().st_size,
        "htmlSha256": hashlib.sha256(output_dir.read_bytes()).hexdigest(),
        "sourceBodySha256": hashlib.sha256(renderer.source.encode()).hexdigest(),
        "textCharacters": len(visible_text),
        **renderer.stats,
        "unknownMacros": dict(renderer.unknown_macros),
        "sourceHeadings": len(re.findall(r"\\(?:section|subsection|subsubsection|paragraph)\*?\{", renderer.source)),
        "sourceFigureRefs": len(re.findall(r"\\(?:lecturefig|includegraphics)(?:\[[^]]*\])?\{|\\begin\{tikzpicture\}", renderer.source)),
        "sourceAnimationRefs": len(re.findall(r"\\lectureanim(?:\[[^]]*\])?\{", renderer.source)),
        "sourceCodeBlocks": len(re.findall(r"\\begin\{lstlisting\}", renderer.source)),
    }
    print(
        f"[{course_id}] Lecture {number:02d}: {record['textCharacters']:,} text chars, "
        f"{record['headings']} headings, {record['paragraphs']} paragraphs, "
        f"{record['equations']} equations, {record['figures']} figures "
        f"({record.get('pdfFiguresConverted', 0)} PDF figures converted)",
        flush=True,
    )
    if renderer.unknown_macros:
        print(f"  Unmapped text macros: {dict(renderer.unknown_macros)}", flush=True)
    return record


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--course", default="cs336", help="Course id matching content/courses.json (e.g. cs336, gse, cs329z).")
    parser.add_argument(
        "--layout",
        choices=("auto", "lecture-scribe", "legacy-cs336"),
        default="auto",
        help="Source directory layout (default: auto; detects Lecture-Scribe courses via course.yaml or units/).",
    )
    parser.add_argument("--source", type=Path, default=None)
    parser.add_argument("--output", type=Path, default=None)
    parser.add_argument("--lecture", type=int, action="append")
    args = parser.parse_args()

    course_id = args.course
    if not COURSE_ID_RE.match(course_id):
        parser.error(f"invalid course id: {course_id!r} (use lowercase letters, digits, and hyphens)")
    spec = resolve_course_spec(course_id, args.source, layout=args.layout)
    source_root = args.source if args.source is not None else spec["default_source"]
    output_arg = args.output if args.output is not None else spec["default_output"]

    if not source_root.is_dir():
        parser.error(f"{course_id} source repository not found: {source_root}")
    for command in ("pdftoppm", "convert", "identify"):
        if shutil.which(command) is None:
            parser.error(f"Required image tool not found: {command}")

    courses = json.loads(COURSE_DATA.read_text(encoding="utf-8"))["courses"]
    courses = [course for course in courses if course["id"] == course_id]
    if len(courses) != 1:
        parser.error(f"Expected {course_id} course metadata in content/courses.json")
    lectures = courses[0]["lectures"]
    valid_numbers = {lecture["number"] for lecture in lectures}
    selected = set(args.lecture or valid_numbers)
    if any(number not in valid_numbers for number in selected):
        parser.error("lecture number not found in content/courses.json")
    if len(selected) != len(args.lecture or selected):
        parser.error("duplicate lecture number")

    output_root = output_arg.resolve()
    if output_root.parts[-2:] != ("course-articles", course_id):
        parser.error(f"output must end in course-articles/{course_id} so image URLs share the same site root")
    output_root.mkdir(parents=True, exist_ok=True)
    records = [
        build_lecture(lecture, output_root, source_root.resolve(), course_id=course_id, layout=args.layout)
        for lecture in lectures
        if lecture["number"] in selected
    ]

    index_path = output_root / "index.json"
    if len(records) == len(lectures):
        index = {"courseId": course_id, "lectures": records}
    elif index_path.is_file():
        index = json.loads(index_path.read_text(encoding="utf-8"))
        by_id = {item["lectureId"]: item for item in index["lectures"]}
        by_id.update({item["lectureId"]: item for item in records})
        index["lectures"] = [by_id[lecture["id"]] for lecture in lectures if lecture["id"] in by_id]
    else:
        index = {"courseId": course_id, "lectures": records}
    index_path.write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    total_chars = sum(item["textCharacters"] for item in index["lectures"])
    print(f"Wrote {len(records)} {course_id} articles; indexed {total_chars:,} visible text characters.")


if __name__ == "__main__":
    main()
