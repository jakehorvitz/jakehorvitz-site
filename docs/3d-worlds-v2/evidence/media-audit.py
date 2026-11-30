"""Decode supplied posters and inspect clips without opening a browser or port."""
from pathlib import Path
from PIL import Image
import json
import subprocess

ROOT = Path(__file__).resolve().parents[3]
posters = []
for path in sorted((ROOT / 'assets/backdrops').glob('*.jpg')):
    with Image.open(path) as image:
        size = list(image.size)
        image.verify()
    posters.append({'path': str(path.relative_to(ROOT)), 'size': size, 'decodes': True})
clips = []
for path in sorted((ROOT / 'assets/backdrops').glob('*.mp4')):
    result = subprocess.run(['ffprobe', '-v', 'error', '-show_entries',
                             'format=duration:stream=codec_name,codec_type,width,height',
                             '-of', 'json', str(path)], capture_output=True, text=True)
    clips.append({'path': str(path.relative_to(ROOT)), 'exit_code': result.returncode,
                  **(json.loads(result.stdout) if result.returncode == 0 else {'error': result.stderr})})
print(json.dumps({'kind': 'media file inspection, not browser playback', 'posters': posters, 'clips': clips}, indent=2))
raise SystemExit(0 if len(posters) == 13 and len(clips) == 13 and all(c['exit_code'] == 0 for c in clips) else 1)
