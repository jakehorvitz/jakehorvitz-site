"""Read-only source audit; this does not replace browser acceptance."""
from pathlib import Path
from html.parser import HTMLParser
from collections import Counter
from lxml import html
from PIL import Image
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parents[3]
SCENES = ['loader', 'stage', 'agents', 'wall', 'room-academic', 'room-jarvis',
          'room-pipeline', 'room-songsheet', 'room-vfx', 'room-claudex', 'album', 'how', 'campus', 'contact']
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}

class Structure(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.issues = [], []
    def handle_starttag(self, tag, attrs):
        if tag not in VOID:
            self.stack.append(tag)
    def handle_endtag(self, tag):
        if not self.stack or self.stack[-1] != tag:
            self.issues.append({'position': self.getpos(), 'end': tag, 'stack': self.stack[-5:]})
        if tag in self.stack:
            while self.stack.pop() != tag:
                pass

def normalized(el):
    return re.sub(r'\s+', ' ', ' '.join(el.itertext())).strip()

source = (ROOT / 'index.html').read_text()
parser = Structure()
parser.feed(source)
doc = html.fromstring(source)
old = html.fromstring((ROOT / 'archive/2026-11-worlds-v1/index.html').read_text())
new_paragraphs = {normalized(p) for p in doc.xpath('//body//p')}
missing_copy = [normalized(p) for p in old.xpath('//body//p')
                if normalized(p) not in new_paragraphs
                and not normalized(p).startswith(('Ten projects, all built solo.', 'Corrections and Reflections Out now'))]
missing_files = set()
for el in doc.xpath('//*[@src or @href]'):
    for attr in ['src', 'href']:
        value = el.get(attr, '')
        if value and not value.startswith(('http:', 'https:', 'data:', 'mailto:', '#')) and not (ROOT / value).is_file():
            missing_files.add(value)
ids = Counter(doc.xpath('//*[@id]/@id'))
actual_scenes = doc.xpath('//*[@data-scene]/@data-scene')
controls = doc.xpath('//*[@data-project]/@data-project')
screens = doc.xpath('//*[@data-project-screen]/@data-project-screen')
rooms = doc.xpath('//*[@data-room]/@data-room')
buttons = doc.xpath('//*[@data-room-open]/@data-room-open')
# Preserve head metadata exactly, including its original wording and JSON-LD.
head_old = [html.tostring(el, method='html') for el in old.xpath('//head/meta|//head/title|//head/script[@type="application/ld+json"]')]
head_new = [html.tostring(el, method='html') for el in doc.xpath('//head/meta|//head/title|//head/script[@type="application/ld+json"]')]
photos = []
for path in sorted((ROOT / 'assets/img/music').glob('*.jpg')):
    with Image.open(path) as image:
        photos.append({'path': str(path.relative_to(ROOT)), 'size': list(image.size)})
backdrops = [{'path': str(path.relative_to(ROOT)), 'bytes': path.stat().st_size}
             for path in sorted((ROOT / 'assets/backdrops').glob('*')) if path.is_file()]
room_images = {el.get('data-room'): len(el.xpath('.//img[not(@data-backdrop)]')) for el in doc.xpath('//*[@data-room]')}
manifest = json.loads((ROOT / 'assets/img/campus/photos.json').read_text())
hashes = []
for line in (ROOT / 'docs/3d-worlds-v2/approved-hashes.txt').read_text().splitlines():
    expected, name = line.split(maxsplit=1)
    hashes.append({'path': name, 'matches': hashlib.sha256((ROOT / name).read_bytes()).hexdigest() == expected})
checks = {
    'balanced_html': not parser.stack and not parser.issues,
    'unique_ids': all(n == 1 for n in ids.values()),
    'scene_order': actual_scenes == SCENES,
    '13_controls_and_matching_screens': len(controls) == 13 and len(set(controls)) == 13 and set(controls) == set(screens),
    'six_rooms_and_matching_buttons': rooms == ['academic', 'jarvis', 'pipeline', 'songsheet', 'vfx', 'claudex'] and rooms == buttons,
    '13_backdrop_stills': doc.xpath('//*[@data-backdrop]/@data-backdrop') == SCENES[1:],
    'original_paragraphs_preserved': not missing_copy,
    'seo_and_jsonld_preserved': head_old == head_new,
    'removed_strip_and_paragraph_absent': 'LIVE TONIGHT' not in source and 'I taught myself to code to solve my own problems' not in source and 'assets/img/strip/' not in source,
    'only_expected_missing_asset': missing_files == {'assets/img/claudex/app.jpg'},
    'empty_campus_manifest_and_no_static_people_photos': manifest == [] and not doc.xpath('//*[@data-scene="campus"]//img[not(@data-backdrop)]'),
    'four_album_photos': len(doc.xpath('//*[@data-scene="album"]//*[@data-photo]')) == 4,
    'all_music_photos_at_least_2000px': len(photos) == 5 and all(max(p['size']) >= 2000 for p in photos),
    'backdrops_below_3MB': len(backdrops) == 26 and all(p['bytes'] <= 3*1024*1024 for p in backdrops),
    'approved_hashes_unchanged': all(p['matches'] for p in hashes),
    'archive_modules_and_styles_exist': all((ROOT / 'archive/2026-11-worlds-v1' / p).is_file() for p in ['index.html','worlds.css','js/worlds.js','js/world-renderer.js']),
}
result = {'kind': 'static source and asset audit, not E2E', 'checks': checks,
          'missing_files': sorted(missing_files), 'missing_original_paragraphs': missing_copy,
          'html_issues': parser.issues, 'room_image_counts': room_images,
          'photos': photos, 'backdrops': backdrops,
          'known_acceptance_gaps': [
              'Opening uses the instructed assets/img/music/red-bass.jpg; pinned acceptance still matches campaign/bass.',
              'Pipeline retains its original diagram; no real pipeline screenshot was supplied.',
              'Claudex app.jpg must be supplied by coordinator before browser acceptance.'
          ]}
print(json.dumps(result, indent=2))
raise SystemExit(0 if all(checks.values()) else 1)
