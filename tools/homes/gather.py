"""Turns finished renders into the pictures the site uses. python3 tools/homes/gather.py <render folder> [prefix]"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter
S, P = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "h"
ORDER = ["books", "clock", "piano", "pots", "chair", "dog"]
pic = lambda n: np.asarray(Image.open(f"{S}/{P}-{n}.webp").convert("RGB")).astype(np.float32)
def save(a, to, q=80, **k): Image.fromarray(np.clip(a + .5, 0, 255).astype(np.uint8)).save(f"public/room/{to}.webp", quality=q, method=6, **k); print(to, a.shape[:2], os.path.getsize(f"public/room/{to}.webp") // 1024, "KB")
for k in "dp":
    base = pic(f"empty-{k}"); save(base, f"empty-{k}", 91); masks = []
    for n in ORDER:
        a = pic(f"{n}-{k}"); seen = a.max(2) > 12; ys, xs = np.where(seen.mean(1) > .04)[0], np.where(seen.mean(0) > .04)[0]; y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; h, w = a.shape[:2]; w_ = np.zeros((h, w), np.float32); e = int(.03 * w)
        yy, xx = np.mgrid[y0:y1, x0:x1]; far = lambda d, edge: np.clip(d / e, 0, 1) if not edge else np.ones_like(d, np.float32)   # soft towards the rest of the room, not at the edge of the picture
        w_[y0:y1, x0:x1] = np.minimum(np.minimum(far(xx - x0, x0 <= 1), far(x1 - 1 - xx, x1 >= w - 1)), np.minimum(far(yy - y0, y0 <= 1), far(y1 - 1 - yy, y1 >= h - 1)))
        m = pic(f"{n}-{k}-m")[..., 0]; m = np.asarray(Image.fromarray((m / m.max() * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.3))).astype(np.float32) / 255; w_ = np.maximum(w_, m); save(base + (a - base) * w_[..., None], f"{n}-{k}", 90); masks.append(m * 255)
    for i in (0, 1): save(np.stack(masks[i * 3:i * 3 + 3], 2), f"mask-{i}-{k}", 90)
    for l in ("night", "lit"): save(pic(f"{l}-{k}"), f"{l}-{k}", 78)
