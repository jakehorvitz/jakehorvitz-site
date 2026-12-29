#!/usr/bin/env python3
"""Offline source/copy audit. This does not claim browser or E2E verification."""
from collections import Counter
from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
import json
import re
import subprocess

ROOT = Path(__file__).resolve().parent.parent
class Page(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.text, self.links, self.files, self.ids, self.projects, self.scenes, self.meta = [], [], [], [], [], [], []
        self.stack = []
        self.skip = 0
        self.feed(source)
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ('script', 'style'):
            self.skip += 1
        if tag == 'meta':
            self.meta.append(attrs)
        if 'id' in attrs:
            self.ids.append(attrs['id'])
        if 'data-project' in attrs:
            self.projects.append(attrs['data-project'])
        if 'data-scene' in attrs:
            self.scenes.append(attrs['data-scene'])
        if tag == 'a':
            self.links.append(attrs.get('href', ''))
        for key in ('href', 'src', 'srcset'):
            value = attrs.get(key, '')
            if value and not value.startswith(('http:', 'https:', 'data:', '#', 'mailto:')):
                self.files.append(value)
    def handle_endtag(self, tag):
        if tag in ('script', 'style'):
            self.skip -= 1
    def handle_data(self, data):
        if not self.skip and data.strip():
            self.text.append(re.sub(r'\s+', ' ', data).strip())

base = subprocess.check_output(['git', 'show', '1fc8251:index.html'], cwd=ROOT, text=True)
current = (ROOT / 'index.html').read_text()
# Only the replaced tuner loader is omitted from the content comparison.
# Its verbatim original remains in the archived page.
content_base = re.sub(r'<div class="intro".*?</div>\s*\n\s*<nav', '<nav', base, flags=re.S)
old, new = Page(content_base), Page(current)
missing_text = dict(Counter(old.text) - Counter(new.text))
missing_links = sorted(set(old.links) - set(new.links))
missing_files = sorted({f for f in new.files if not (ROOT / f).is_file()})
duplicate_ids = [i for i, n in Counter(new.ids).items() if n > 1]
missing_fragments = sorted({f for f in new.links if f.startswith('#') and f[1:] not in new.ids})
jsonld = lambda s: re.search(r'<script type="application/ld\+json">(.*?)</script>', s, re.S).group(1).strip()
checks = {
    'all_original_content_text_nodes': not missing_text,
    'all_original_links': not missing_links,
    'all_local_html_assets_exist': not missing_files,
    'unique_ids': not duplicate_ids,
    'all_fragment_targets_exist': not missing_fragments,
    'eleven_unique_project_controls': len(new.projects) == len(set(new.projects)) == 11,
    'eight_ordered_scenes': new.scenes == ['hero','agents','selected-work','gallery-room','sunset-strip','how','now','contact'],
    'seo_meta_preserved': old.meta == new.meta,
    'jsonld_preserved': jsonld(base) == jsonld(current),
    'title_preserved': re.search(r'<title>.*?</title>', base).group() == re.search(r'<title>.*?</title>', current).group(),
    'cname_preserved': (ROOT / 'CNAME').read_bytes() == subprocess.check_output(['git','show','1fc8251:CNAME'],cwd=ROOT),
    'archive_preserved': (ROOT / 'archive/2026-11-stage/index.html').read_text().replace('<head>\n<base href="../../">','<head>',1) == base,
    'vendored_three_exists': (ROOT / 'assets/vendor/three.module.min.js').is_file(),
}
pins = {
    'docs/3d-worlds/spec.md':'2883dddb2de4e8805004b0e9d84db4cccd2d75f321c76a7fa38cda7d02860568',
    'scripts/accept-3d.sh':'e5e534417bce8a77f6ce069543fca8cc5da7ad186f8cbcee7ed05ec93fb26418',
    'scripts/accept-3d.mjs':'cd2c638a8d5160dafeb8ab74b7449be602c982194e19af21361eca99fba6e754',
}
for path, expected in pins.items():
    checks['pinned_' + path] = sha256((ROOT / path).read_bytes()).hexdigest() == expected
report = {'kind':'source audit; not E2E', 'base':'1fc8251', 'checks':checks,
          'missing_content_text':missing_text, 'missing_links':missing_links, 'missing_files':missing_files,
          'duplicate_ids':duplicate_ids, 'missing_fragments':missing_fragments,
          'excluded':'The superseded tuner loader only; preserved verbatim in archive.'}
output = ROOT / 'docs/3d-worlds/evidence/content-audit.json'
output.write_text(json.dumps(report,indent=2) + '\n')
for name, passed in checks.items():
    print(('PASS' if passed else 'FAIL') + '  ' + name)
print(f'{sum(checks.values())}/{len(checks)} source checks passed; {output.relative_to(ROOT)}')
raise SystemExit(0 if all(checks.values()) else 1)
