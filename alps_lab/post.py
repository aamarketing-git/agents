"""Bloom + vignette + slight grade. usage: post.py in_dir out_dir"""
import sys, os, glob
import numpy as np
from PIL import Image, ImageFilter

src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
vig = None
for fp in sorted(glob.glob(os.path.join(src, "f*.png"))):
    out = os.path.join(dst, os.path.basename(fp))
    if os.path.exists(out) and os.path.getmtime(out) > os.path.getmtime(fp):
        continue
    im = Image.open(fp).convert("RGB")
    a = np.asarray(im).astype(np.float32) / 255.0
    lum = a.max(axis=2, keepdims=True)
    bright = np.clip((lum - 0.55) / 0.45, 0, 1) * a
    bi = Image.fromarray((bright * 255).astype(np.uint8))
    w = im.size[0]
    glow = sum(np.asarray(bi.filter(ImageFilter.GaussianBlur(w * k))).astype(np.float32) / 255.0 * g
               for k, g in ((0.006, 0.55), (0.02, 0.45), (0.06, 0.35)))
    glow *= np.array([1.0, 0.82, 0.6], np.float32)      # warm bloom
    res = a + glow
    if vig is None:
        h_, w_ = a.shape[:2]
        yy, xx = np.mgrid[0:h_, 0:w_]
        d = np.sqrt(((xx - w_ / 2) / (w_ / 2)) ** 2 + ((yy - h_ / 2) / (h_ / 2)) ** 2) / np.sqrt(2)
        vig = (1 - 0.45 * np.clip(d, 0, 1) ** 2.2)[..., None]
    res = res * vig
    res = 1 - np.exp(-res * 1.15)       # soft shoulder
    res = res / (1 - np.exp(-1.15))
    Image.fromarray((np.clip(res, 0, 1) * 255).astype(np.uint8)).save(out)
    print("post", os.path.basename(fp), flush=True)
