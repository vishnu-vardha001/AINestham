from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image

root = Path(r"c:\Users\DELL\Desktop\Github P\ainestham-class5-labs\public\labs")
files = [
    "build-school.png",
    "build-hospital.png",
    "build-bank.png",
    "build-post.png",
    "build-police.png",
    "village-house.jpg",
    "village-people.jpg",
    "village-cart.jpg",
    "village-animals.jpg",
    "village-hens.jpg",
    "village-pets.jpg",
    "village-cows.jpg",
    "village-kids.jpg",
]


def knockout(src: Path, dst: Path, thresh=240):
    im = Image.open(src).convert("RGBA")
    arr = np.array(im)
    h, w = arr.shape[:2]
    rgb = arr[:, :, :3].astype(np.int16)
    bg = (rgb[:, :, 0] >= thresh) & (rgb[:, :, 1] >= thresh) & (rgb[:, :, 2] >= thresh)
    vis = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        if bg[0, x]:
            vis[0, x] = True
            q.append((0, x))
        if bg[h - 1, x]:
            vis[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if bg[y, 0] and not vis[y, 0]:
            vis[y, 0] = True
            q.append((y, 0))
        if bg[y, w - 1] and not vis[y, w - 1]:
            vis[y, w - 1] = True
            q.append((y, w - 1))
    while q:
        y, x = q.popleft()
        for ny, nx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= ny < h and 0 <= nx < w and not vis[ny, nx] and bg[ny, nx]:
                vis[ny, nx] = True
                q.append((ny, nx))
    halo = vis.copy()
    halo[1:, :] |= vis[:-1, :]
    halo[:-1, :] |= vis[1:, :]
    halo[:, 1:] |= vis[:, :-1]
    halo[:, :-1] |= vis[:, 1:]
    arr[:, :, 3] = np.where(halo, 0, arr[:, :, 3])
    Image.fromarray(arr).save(dst)


for name in files:
    src = root / name
    dst = root / (Path(name).stem + ".png")
    print("knock", name, "->", dst.name)
    knockout(src, dst)
    print("  done", dst.stat().st_size)
print("ok")
