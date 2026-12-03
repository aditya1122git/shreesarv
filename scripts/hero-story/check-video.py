"""Verify both encoded variants without changing any assets."""
from pathlib import Path
import subprocess
import cv2
import imageio_ffmpeg
import numpy as np

root = Path(__file__).resolve().parents[2]
for variant in ('desktop', 'mobile'):
    path = root / 'public' / 'hero-video' / f'shreesarv-reel-{variant}.mp4'
    capture = cv2.VideoCapture(str(path))
    fps, count = capture.get(cv2.CAP_PROP_FPS), int(capture.get(cv2.CAP_PROP_FRAME_COUNT))
    size = int(capture.get(3)), int(capture.get(4))
    assert fps == 30 and count == 1200
    assert size == ((1920, 1080) if variant == 'desktop' else (720, 1280))
    ok, first = capture.read()
    assert ok
    capture.set(cv2.CAP_PROP_POS_FRAMES, count-1)
    ok, last = capture.read()
    assert ok
    delta = float(np.abs(first.astype(float)-last.astype(float)).mean())
    # Sharp grid edges quantize differently in the initial I-frame and final
    # predicted frame. Check low-frequency scene continuity separately, while
    # retaining a full-resolution bound to catch actual cuts or brightness jumps.
    first_small = cv2.resize(first, (320, 180), interpolation=cv2.INTER_AREA)
    last_small = cv2.resize(last, (320, 180), interpolation=cv2.INTER_AREA)
    scene_delta = float(np.abs(first_small.astype(float)-last_small.astype(float)).mean())
    assert scene_delta < 2 and delta < 4, f'{variant}: loop scene/full differences {scene_delta}/{delta}'
    capture.release()
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-i', str(path), '-f', 'null', '-'], check=True)
    print(f'{variant}: {size}, {fps} FPS, {count/fps}s, loop scene difference {scene_delta:.3f}/255, full decode passed')
