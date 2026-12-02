#!/usr/bin/env python3
"""check-flicker.py — flicker / white-flash gate for a rendered mp4. A film that fails this is NOT delivered.

It decodes every frame at low resolution and measures what a viewer perceives as "screen flashing":
  * WHITE-OUT frames      mean luma > 0.80 (a washed / white / lime screen)
  * longest white run     consecutive frames above that level (a held white block, e.g. 0.5 s of cream background)
  * flash hits            frames whose luma jumps > 0.25 vs the previous frame
  * flashes per second    worst 1-second window (accessibility rule of thumb: no more than 3 general flashes in any second)
  * dead frames           near-black frames (mean luma < 0.06): flicker is black<->bright, not just bright
  * first frame           a bright first frame becomes the thumbnail and looks like a glitch

Usage:  python3 scripts/check-flicker.py <video.mp4> [--mode=off|soft|full]
  --mode matches identity.flash of the spec (default soft) and sets the limits:
      off   0 hits allowed, 0 white-out frames           (user complained about flashes / "me marea")
      soft  <= 6 hits, <= 3 white-out frames, runs <= 1   (default)
      full  <= 24 hits, <= 12 white-out frames, runs <= 2 (classic Katana)
  Every mode also requires: <= 3 hits in any 1 s window, first-frame luma <= 0.5, dead frames <= 30 % of the film.
Exit code 0 = pass, 1 = fail (prints which rule and the frames), 2 = tool error.
Needs: numpy, Pillow and a working ffmpeg (the engine's Remotion ffmpeg or a system one).
"""
import glob, os, shutil, subprocess, sys, tempfile

import numpy as np
from PIL import Image

args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
if len(args) != 1:
    print(__doc__); sys.exit(2)
video, mode = args[0], opt.get('mode', 'soft')
LIMITS = {'off': dict(hits=0, white=0, run=0), 'soft': dict(hits=6, white=3, run=1), 'full': dict(hits=24, white=12, run=2)}
if mode not in LIMITS:
    print('--mode must be off|soft|full'); sys.exit(2)
L = LIMITS[mode]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def _runs(c):
    try:
        return subprocess.run([c, '-version'], capture_output=True).returncode == 0
    except OSError:
        return False


ff = next((c for c in glob.glob(os.path.join(root, 'node_modules/@remotion/compositor-*/ffmpeg*')) + ['ffmpeg'] if (os.path.isfile(c) or c == 'ffmpeg') and _runs(c)), None)
if not ff:
    print('no working ffmpeg found'); sys.exit(2)

tmp = tempfile.mkdtemp()
try:
    probe = subprocess.run([ff, '-i', video], capture_output=True, text=True).stderr
    fps = 30.0
    import re
    m = re.search(r'(\d+(?:\.\d+)?) fps', probe)
    if m: fps = float(m.group(1))
    subprocess.run([ff, '-y', '-v', 'error', '-i', video, '-vf', 'scale=160:90', os.path.join(tmp, '%05d.png')], check=True)
    files = sorted(glob.glob(os.path.join(tmp, '*.png')))
    if len(files) < 2:
        print('could not decode frames'); sys.exit(2)
    luma = np.array([np.asarray(Image.open(f).convert('L'), dtype=float).mean() / 255 for f in files])
finally:
    shutil.rmtree(tmp, ignore_errors=True)

n = len(luma)
white = [i for i in range(n) if luma[i] > 0.80]
runs, i = [], 0
while i < n:
    if luma[i] > 0.80:
        j = i
        while j + 1 < n and luma[j + 1] > 0.80: j += 1
        runs.append((i, j)); i = j + 1
    else:
        i += 1
longest = max([b - a + 1 for a, b in runs], default=0)
hits = [i for i in range(1, n) if luma[i] - luma[i - 1] > 0.25]
win = int(round(fps))
worst = max([sum(1 for x in hits if t <= x < t + win) for t in range(0, max(1, n - win))] or [0])
dead = int((luma < 0.06).sum())

print(f'{video}: {n} frames @ {fps:g} fps, mode={mode}')
print(f'  white-out frames (luma>0.80): {len(white):3d}   limit {L["white"]}')
print(f'  longest white run           : {longest:3d}   limit {L["run"]}')
print(f'  flash hits (jump>0.25)      : {len(hits):3d}   limit {L["hits"]}')
print(f'  worst 1-second window       : {worst:3d}   limit 3')
print(f'  first frame luma            : {luma[0]:.2f}   limit 0.50')
print(f'  dead (near-black) frames    : {dead:3d} ({100 * dead / n:.0f}%)   limit 30%')

fails = []
if len(white) > L['white']: fails.append(f'white-out frames {len(white)} > {L["white"]}: frames {white[:12]}')
if longest > L['run']: fails.append(f'white run {longest} > {L["run"]} (a held white/lime screen)')
if len(hits) > L['hits']: fails.append(f'flash hits {len(hits)} > {L["hits"]}: frames {hits[:16]}')
if worst > 3: fails.append(f'{worst} flashes inside one second (limit 3)')
if luma[0] > 0.5: fails.append(f'first frame is bright ({luma[0]:.2f}) - it becomes the thumbnail')
if dead / n > 0.30: fails.append(f'{100 * dead / n:.0f}% of frames are near-black: scene with nothing moving between hits')
if fails:
    print('FAIL:')
    for f in fails: print('  -', f)
    print('FIX (in this order): 1) set identity.flash to "off" (or "soft"); 2) hook-word-slam without blocks:true; 3) transitions other than flashlight/white/flashBurn/flashAccent;'
          ' 4) give empty scenes motion (hud-stat value>0); 5) lower music.energy one level. Re-render and run this check again.')
    sys.exit(1)
print('PASS')
