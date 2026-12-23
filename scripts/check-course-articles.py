"""Validate deployed native course fragments; optionally audit them against LaTeX course sources."""
from __future__ import annotations

import argparse
from collections import Counter
import hashlib
from html.parser import HTMLParser
import importlib.util
import json
from pathlib import Path
import re
import xml.etree.ElementTree as ET
from urllib.parse import parse_qs, urlsplit

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
MAX_ANIMATION_BYTES = 2 * 1024 * 1024
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}
BLOCK = {'p', 'section', 'figure', 'aside', 'blockquote', 'ul', 'ol', 'dl', 'table', 'div', 'pre', 'h2', 'h3', 'h4', 'h5', 'h6'}

class Article(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.ids = set()
        self.images = []
        self.videos = []
        self.posters = []
        self.links = []
        self.parts = []
        self.codes = []
        self.code = None
        self.counts = Counter()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        assert tag not in {'script', 'iframe', 'object', 'embed', 'style'}, f'unsafe article element: {tag}'
        assert not any(key.startswith('on') for key in attrs), 'inline event handler'
        if tag in BLOCK:
            assert 'p' not in self.stack, f'block <{tag}> nested in paragraph'
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, f'duplicate anchor: {attrs["id"]}'
            self.ids.add(attrs['id'])
        if tag == 'img':
            assert attrs.get('alt'), 'image missing alternative text'
            self.images.append(attrs['src'])
        if tag == 'video':
            assert attrs.get('poster'), 'video missing poster image'
            self.posters.append(attrs['poster'])
            if attrs.get('src'):
                self.videos.append(attrs['src'])
        if tag == 'source' and 'video' in self.stack:
            assert attrs.get('src'), 'video source missing src'
            self.videos.append(attrs['src'])
        if tag == 'a':
            # Reject ambiguous attributes even on Python versions that preserve &section.
            assert not re.search(r'&(?![A-Za-z][A-Za-z0-9]*;|#(?:[0-9]+|[xX][0-9A-Fa-f]+);)', self.get_starttag_text()), 'unescaped ampersand in link attributes (use &amp;)'
            self.links.append(attrs.get('href', ''))
        classes = attrs.get('class', '').split()
        for name in ['course-source-callout', 'course-code-block', 'course-source-table', 'course-footnote-ref']:
            if name in classes:
                self.counts[name] += 1
        if tag == 'math':
            self.counts['math'] += 1
        if tag == 'pre':
            self.code = []
        if tag not in VOID:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        assert self.stack and self.stack[-1] == tag, f'unbalanced </{tag}>: {self.stack[-5:]}'
        self.stack.pop()
        if tag == 'pre':
            self.codes.append(''.join(self.code or []))
            self.code = None

    def handle_data(self, text):
        self.parts.append(text)
        if self.code is not None:
            self.code.append(text)


def compact(value):
    return re.sub(r'\s+', '', value)


def source_evidence(module, nodes, source, *, include_code_captions=True):
    fragments, code = [], []
    counts = Counter()
    def walk(nodes):
        for node in nodes:
            if isinstance(node, module.LatexMathNode):
                counts['math'] += 1
            elif isinstance(node, module.LatexCharsNode):
                text = compact(node.chars)
                if len(text) >= 4:
                    fragments.append(text)
            elif isinstance(node, module.LatexGroupNode):
                walk(node.nodelist)
            elif isinstance(node, module.LatexMacroNode):
                name = node.macroname
                args = [x for x in getattr(getattr(node, 'nodeargd', None), 'argnlist', []) if x is not None]
                if name in module.IGNORED_MACROS or name in {'ref', 'eqref', 'string', '\\'} or name in module.ACCENT_MAPS:
                    continue
                if name == 'lecturefig':
                    counts['images'] += 1
                    args = args[-1:]
                elif name == 'lectureanim':
                    counts['videos'] += 1
                    args = args[-1:]
                elif name == 'includegraphics':
                    counts['images'] += 1
                    continue
                elif name in {'href', 'parbox', 'resizebox', 'textcolor'}:
                    args = args[-1:]
                elif name == 'multicolumn':
                    args = args[2:3]
                elif name == 'texorpdfstring':
                    args = args[:1]
                elif name == 'footnote':
                    counts['footnotes'] += 1
                    args = args[-1:]
                elif name in module.HEADING_COMMANDS:
                    counts['headings'] += 1
                    args = args[-1:]
                for arg in args:
                    if isinstance(arg, module.LatexGroupNode):
                        walk(arg.nodelist)
            elif isinstance(node, module.LatexEnvironmentNode):
                name = node.environmentname
                if name == 'lstlisting':
                    raw = source[node.pos:node.pos + node.len]
                    start = re.match(r'\\begin\{lstlisting\}(?:\[([^\]]*)\])?', raw, re.S)
                    code.append(raw[start.end():raw.rfind(r'\end{lstlisting}')].strip('\r\n'))
                    raw_caption = module.extract_braced_option(start.group(1) or '', 'caption') if (start and include_code_captions) else None
                    if raw_caption:
                        cap_nodes, _, _ = module.LatexWalker(raw_caption, latex_context=module.make_context()).get_latex_nodes()
                        walk(cap_nodes)
                    continue
                if name == 'tikzpicture':
                    counts['images'] += 1
                    continue
                if name in module.MATH_ENVIRONMENTS or name in {'cases', 'bmatrix', 'pmatrix', 'aligned', 'array'}:
                    counts['math'] += 1
                    continue
                if name in {'importantbox', 'knowledgebox', 'warningbox', 'tcolorbox'}:
                    counts['callouts'] += 1
                    for arg in getattr(node.nodeargd, 'argnlist', []):
                        if arg is not None and isinstance(arg, module.LatexGroupNode):
                            walk(arg.nodelist)
                if name in {'tabularx', 'tabular', 'tabular*'}:
                    counts['tables'] += 1
                walk(node.nodelist or [])
    walk(nodes)
    return fragments, code, counts


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--course', default='cs336', help='Course id to audit when --source is supplied (default: cs336).')
    parser.add_argument('--layout', choices=('auto', 'lecture-scribe', 'legacy-cs336'), default='auto', help='Source layout override when --source is supplied (default: auto).')
    parser.add_argument('--source', type=Path, help='Also compare every original text fragment/code block (requires pylatexenc).')
    args = parser.parse_args()
    courses = json.loads((ROOT / 'content/courses.json').read_text())['courses']
    entries = []
    lecture_numbers = {}
    for course in courses:
        manifest = json.loads((DIST / f'course-articles/{course["id"]}/index.json').read_text())
        assert manifest['courseId'] == course['id'], 'course manifest mismatch'
        assert {x['lectureId'] for x in manifest['lectures']} == {x['id'] for x in course['lectures']}, 'lecture coverage mismatch'
        for lecture in course['lectures']:
            lecture_numbers[(course['id'], lecture['id'])] = lecture['number']
        entries.extend((course['id'], entry) for entry in manifest['lectures'])
    module = None
    source_spec = None
    if args.source:
        spec = importlib.util.spec_from_file_location('course_migration', ROOT / 'scripts/migrate-course-notes.py')
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        source_spec = module.resolve_course_spec(args.course, args.source.resolve(), layout=args.layout)
    totals = Counter()
    audited_source_articles = 0
    for course_id, entry in entries:
        identity = entry['lectureId']
        file = (DIST / entry['file'].removeprefix('./')).resolve()
        assert file.is_relative_to(DIST.resolve()), 'article path escapes dist'
        text = file.read_text()
        assert hashlib.sha256(file.read_bytes()).hexdigest() == entry['htmlSha256'], f'{identity}: modified generated HTML'
        parsed = Article()
        parsed.feed(text)
        parsed.close()
        assert not parsed.stack, f'{identity}: unclosed elements {parsed.stack}'
        assert len(parsed.images) == entry['sourceFigureRefs'] == entry['inlineImages'], f'{identity}: figure count mismatch'
        assert len(parsed.videos) == entry.get('sourceAnimationRefs', 0) == entry.get('animations', 0), f'{identity}: animation count mismatch'
        assert len(parsed.posters) == len(parsed.videos), f'{identity}: animation poster count mismatch'
        assert len(parsed.codes) == entry['sourceCodeBlocks'], f'{identity}: code count mismatch'
        assert all(item['id'] in parsed.ids for item in entry['toc']), f'{identity}: missing TOC anchors'
        assert all(item['title'].strip() for item in entry['toc']), f'{identity}: empty TOC heading'
        assert not re.search(r'<h[1-6][^>]*>\s*</h[1-6]>', text), f'{identity}: empty heading element'
        assert not re.search(r'<tr>\s*(?:<t[hd]>\s*</t[hd]>\s*)+</tr>', text), f'{identity}: empty table row'
        assert parsed.counts['math'] == entry['equations'], f'{identity}: duplicated or missing equations'
        assert parsed.counts['course-source-callout'] == entry['callouts'], f'{identity}: callout count mismatch'
        for source in parsed.images + parsed.posters:
            image = (DIST / source.removeprefix('./')).resolve()
            assert image.is_relative_to(DIST.resolve()), f'{identity}: asset path escapes dist'
            header = image.read_bytes()[:12]
            assert header[:4] == b'RIFF' and header[8:12] == b'WEBP', f'{identity}: invalid WebP {source}'
        for source in parsed.videos:
            video = (DIST / source.removeprefix('./')).resolve()
            assert video.is_relative_to(DIST.resolve()), f'{identity}: video path escapes dist'
            assert video.is_file(), f'{identity}: missing video {source}'
            assert video.stat().st_size <= MAX_ANIMATION_BYTES, f'{identity}: video exceeds 2 MB limit {source}'
            vhead = video.read_bytes()[:16]
            assert (len(vhead) >= 12 and vhead[4:8] == b'ftyp') or (len(vhead) >= 4 and vhead[:4] == b'\x1a\x45\xdf\xa3'), f'{identity}: invalid MP4/WebM {source}'
        for href in parsed.links:
            if href.startswith('#'):
                query = parse_qs(urlsplit(href[1:]).query)
                assert query.get('course', [course_id]) == [course_id], f'{identity}: link loses course route {href}'
                assert query.get('lecture') == [identity], f'{identity}: link loses lecture route {href}'
                target = query.get('section', [''])[0]
                assert target in parsed.ids, f'{identity}: broken internal link {href}'
            else:
                assert href.startswith(('https://', 'http://', 'mailto:')), f'{identity}: invalid link {href}'
        for match in re.finditer(r'<math\b.*?</math>', text, re.S):
            math = ET.fromstring(match.group())
            assert math.tag == '{http://www.w3.org/1998/Math/MathML}math', f'{identity}: invalid math namespace'
            assert not any('\\' in (element.text or '') for element in math.iter()), f'{identity}: unsupported math token'
        if module and course_id == args.course:
            number = lecture_numbers[(course_id, identity)]
            directory = module.main_source_dir(number, args.source.resolve(), course_id=course_id, layout=args.layout, course_spec=source_spec)
            original = module.source_body(directory, number, course_id=course_id, course_spec=source_spec)
            assert hashlib.sha256(original.encode()).hexdigest() == entry['sourceBodySha256'], f'{identity}: stale source migration'
            nodes, _, _ = module.LatexWalker(original, latex_context=module.make_context()).get_latex_nodes()
            fragments, codes, expected = source_evidence(module, nodes, original, include_code_captions='course-code-caption' in text)
            rendered_text = compact(''.join(parsed.parts))
            missing = [fragment for fragment in fragments if fragment not in rendered_text]
            assert not missing, f'{identity}: missing {len(missing)} source text fragments: {missing[:5]}'
            assert parsed.counts['math'] == expected['math'], f'{identity}: lost source equations'
            assert parsed.codes == codes, f'{identity}: changed source code'
            assert parsed.counts['course-footnote-ref'] == expected['footnotes'], f'{identity}: lost footnotes'
            assert parsed.counts['course-source-callout'] == expected['callouts'], f'{identity}: lost callouts'
            assert parsed.counts['course-source-table'] == expected['tables'], f'{identity}: lost tables'
            assert len(entry['toc']) == expected['headings'], f'{identity}: lost headings'
            assert len(parsed.images) == expected['images'], f'{identity}: lost images'
            assert len(parsed.videos) == expected['videos'], f'{identity}: lost animations'
            totals['sourceTextFragments'] += len(fragments)
            audited_source_articles += 1
        totals['articles'] += 1
        totals['headings'] += len(entry['toc'])
        totals['images'] += len(parsed.images)
        if parsed.videos:
            totals['videos'] += len(parsed.videos)
        totals['formulas'] += parsed.counts['math']
        totals['codeBlocks'] += len(parsed.codes)
        totals['callouts'] += parsed.counts['course-source-callout']
        totals['footnotes'] += parsed.counts['course-footnote-ref']
    if args.source:
        assert audited_source_articles > 0, f'course {args.course!r} not found in content/courses.json'
    print('Course migration audit passed: ' + ', '.join(f'{value} {key}' for key, value in totals.items()))

if __name__ == '__main__':
    main()
