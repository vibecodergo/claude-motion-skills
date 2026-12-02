#!/usr/bin/env python3
"""verify-render.py — detect corrupted (tiled / duplicated / glitched) frames in a rendered mp4.

Why: rendering with several browser tabs (--concurrency >= 2) can turn frames with big filters/3D into tiled or duplicated images, while
single-frame stills stay perfect — so a contact sheet cannot reveal it. This script renders N single-frame stills of the SAME spec and
compares them with the same frames of the mp4. Stills are deterministic and unaffected by the bug, so a large difference = a corrupt frame.

Usage:  python3 scripts/verify-render.py <spec.json> <video.mp4> [--n=24] [--scale=0.5] [--thr=0.05]
Exit code 0 = all sampled frames match, 1 = corrupt frames found, 2 = usage/tool error.
Needs: node (+ the engine's node_modules), numpy, Pillow. Re-render with the default --concurrency=1 if frames are reported.
Note: it samples N frames (default 24). If a fraction p of frames is corrupt it misses them with probability (1-p)^N, so use --n=60+ for a
final check of a long film. Sampled frames avoid exact scene starts so transitions don't cause false alarms.
"""
import glob, os, re, subprocess, sys, tempfile

import numpy as np
from PIL import Image

args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
if len(args) != 2:
    print(__doc__); sys.exit(2)
spec, mp4 = args
n, scale, thr = int(opt.get('n', 24)), float(opt.get('scale', 0.5)), float(opt.get('thr', 0.05))
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# 1) film length / fps from the CLI's own table
info = subprocess.run(['node', os.path.join(root, 'scripts/render-spec.mjs'), spec, '--props-only'], capture_output=True, text=True, cwd=root)
m = re.search(r'@(\d+)\s+.*?(\d+)f\s*=', info.stdout)
if not m:
    print(info.stdout[-600:], info.stderr[-600:]); print('could not read fps/frames from render-spec --props-only'); sys.exit(2)
fps, total = int(m.group(1)), int(m.group(2))

# 2) sample frames: evenly spread, offset by 7 so they don't all sit on a cut
frames = sorted({min(total - 2, 3 + int(i * (total - 6) / n) + 7 * (i % 3)) for i in range(n)})

# 3) clean single-frame stills
out = subprocess.run(['node', os.path.join(root, 'scripts/render-spec.mjs'), spec, '--stills=' + ','.join(map(str, frames)), f'--scale={scale}'], capture_output=True, text=True, cwd=root)
stills = {int(a): b for a, b in re.findall(r'^still (\d+) (\S+)$', out.stdout, re.M)}
if len(stills) < len(frames):
    print(out.stdout[-800:], out.stderr[-800:]); print('stills failed'); sys.exit(2)

# 4) same frames from the mp4
def _runs(c):
    try:
        return subprocess.run([c, '-version'], capture_output=True).returncode == 0
    except OSError:  # e.g. the musl build on a glibc system exists but cannot start
        return False
ff = next((c for c in glob.glob(os.path.join(root, 'node_modules/@remotion/compositor-*/ffmpeg*')) + ['ffmpeg'] if (os.path.isfile(c) or c == 'ffmpeg') and _runs(c)), None)
if not ff:
    print('no working ffmpeg found (install ffmpeg or reinstall node_modules)'); sys.exit(2)
tmp = tempfile.mkdtemp()
bad, rows = [], []
for f in frames:
    still = Image.open(stills[f]).convert('L')
    w, h = still.size
    a = np.asarray(still.resize((240, 135), Image.BILINEAR), dtype=float) / 255
    # compare with the mp4 frames f-1, f, f+1 and keep the best match: a 1-frame timestamp offset on a flash frame would otherwise look
    # like corruption, while a tiled/duplicated frame differs from ALL of its neighbours (they are the same scene)
    best = 9.0
    for g in (f - 1, f, f + 1):
        p = os.path.join(tmp, f'{f}_{g}.png')
        subprocess.run([ff, '-y', '-v', 'error', '-ss', f'{(g + 0.5) / fps:.4f}', '-i', mp4, '-frames:v', '1', '-vf', f'scale={w}:{h}', p], check=True)
        b = np.asarray(Image.open(p).convert('L').resize((240, 135), Image.BILINEAR), dtype=float) / 255
        best = min(best, float(np.abs(a - b).mean()))
    d = best
    rows.append((f, d))
    if d > thr:
        bad.append((f, d))

print(f'{mp4}: compared {len(frames)} of {total} frames against clean stills (threshold {thr})')
print('median diff %.4f   max diff %.4f' % (np.median([d for _, d in rows]), max(d for _, d in rows)))
if bad:
    print(f'CORRUPT: {len(bad)} sampled frames differ from the clean still:')
    for f, d in bad:
        print(f'  frame {f}  t={f / fps:.2f}s  diff {d:.3f}')
    print('=> re-render with the default --concurrency=1 (do not pass --concurrency>1) and run this check again.')
    sys.exit(1)
print('OK: no corrupt frames among the sampled ones.')
