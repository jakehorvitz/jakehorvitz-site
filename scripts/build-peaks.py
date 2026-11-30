#!/usr/bin/env python3
"""Precompute the waveform drawn in the contact room from the real No Promises preview.
Decodes the file with ffmpeg to mono 16-bit PCM and writes per-bin peak and RMS values.
Usage: python3 scripts/build-peaks.py  (writes assets/audio/no-promises-peaks.json)"""
import array, json, math, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'assets/audio/no-promises-preview.m4a'
OUT = ROOT / 'assets/audio/no-promises-peaks.json'
RATE, BINS = 8000, 240

probe = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=codec_name,sample_rate,channels',
                                   '-of', 'json', str(SRC)], check=True, capture_output=True).stdout)
stream = probe['streams'][0]
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(SRC), '-ac', '1', '-ar', str(RATE), '-f', 's16le', '-'],
                     check=True, capture_output=True).stdout
samples = array.array('h'); samples.frombytes(pcm)
if sys.byteorder == 'big': samples.byteswap()
per = len(samples) / BINS
peaks, rms = [], []
for i in range(BINS):
    chunk = samples[int(i * per):int((i + 1) * per)] or array.array('h', [0])
    peaks.append(round(max(abs(s) for s in chunk) / 32768, 3))
    rms.append(round(math.sqrt(sum(s * s for s in chunk) / len(chunk)) / 32768, 3))
OUT.write_text(json.dumps({
    'source': 'assets/audio/no-promises-preview.m4a',
    'duration': round(float(probe['format']['duration']), 2),
    'codec': stream['codec_name'], 'sampleRate': int(stream['sample_rate']), 'channels': stream['channels'],
    'bins': BINS, 'peak': peaks, 'rms': rms,
}, separators=(',', ':')) + '\n')
print(f'wrote {OUT.relative_to(ROOT)}: {BINS} bins, max peak {max(peaks)}')
