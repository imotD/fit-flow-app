#!/usr/bin/env python3
"""Fit Flow PBI-2.1 — placeholder 2-frame WebP dari hasaneyldrm/exercises-dataset.

Prasyarat: python3 + Pillow (`python3 -m venv .venv && .venv/bin/pip install Pillow`).
Jalankan dari root repo: `.venv/bin/python scripts/fetch-dataset-frames.py`.

Sumber data: https://github.com/hasaneyldrm/exercises-dataset (MIT; media © Gym visual).
Frame start = frame 0, frame end = frame yang paling berbeda dari frame 0.
Hasil 180x180 WebP di src/assets/exercises/ (replace final 512px di PBI-4.2).
"""

import io
import json
import os
import urllib.request

from PIL import Image, ImageChops, ImageStat

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAP_PATH = os.path.join(ROOT, 'scripts', 'dataset-map.json')
DATA_URL = 'https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/data/exercises.json'
RAW_BASE = 'https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/'
OUT_DIR = os.path.join(ROOT, 'src', 'assets', 'exercises')
SIZE = 180
QUALITY = 82


def load_dataset() -> dict:
    with urllib.request.urlopen(DATA_URL, timeout=60) as response:
        return {item['id']: item for item in json.load(response)}


def contain(image: Image.Image) -> Image.Image:
    image = image.copy()
    image.thumbnail((SIZE, SIZE), Image.LANCZOS)
    canvas = Image.new('RGB', (SIZE, SIZE), (255, 255, 255))
    canvas.paste(image, ((SIZE - image.width) // 2, (SIZE - image.height) // 2))
    return canvas


def extract_frames(gif_bytes: bytes) -> tuple[Image.Image, Image.Image]:
    image = Image.open(io.BytesIO(gif_bytes))
    frames = []
    for index in range(getattr(image, 'n_frames', 1)):
        image.seek(index)
        frames.append(image.convert('RGB'))
    start = frames[0]
    end = max(frames, key=lambda frame: ImageStat.Stat(ImageChops.difference(start, frame)).mean[0])
    return start, end


def main() -> None:
    dataset = load_dataset()
    with open(MAP_PATH, encoding='utf8') as handle:
        mapping = json.load(handle)['map']
    os.makedirs(OUT_DIR, exist_ok=True)
    for our_id, meta in mapping.items():
        source = dataset[meta['dataset_id']]
        with urllib.request.urlopen(RAW_BASE + source['gif_url'], timeout=60) as response:
            start, end = extract_frames(response.read())
        contain(start).save(os.path.join(OUT_DIR, f'{our_id}-start.webp'), 'WEBP', quality=QUALITY, method=6)
        contain(end).save(os.path.join(OUT_DIR, f'{our_id}-end.webp'), 'WEBP', quality=QUALITY, method=6)
        print(f'{our_id} <- {source["id"]} {source["name"]}')


if __name__ == '__main__':
    main()
