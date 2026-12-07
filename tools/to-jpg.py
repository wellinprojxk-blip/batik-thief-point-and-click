#!/usr/bin/env python3
"""Convert a PNG screenshot to a 1280x800 JPEG at quality 90, under 256 KiB."""
import os
import sys

from PIL import Image

MAX_BYTES = 262144


def main() -> int:
    if len(sys.argv) != 3:
        print("usage: to-jpg.py <in.png> <out.jpg>", file=sys.stderr)
        return 2
    src, dst = sys.argv[1], sys.argv[2]
    with Image.open(src) as im:
        im = im.convert("RGB")
        if im.size != (1280, 800):
            im = im.resize((1280, 800), Image.LANCZOS)
        quality = 90
        im.save(dst, "JPEG", quality=quality, optimize=True, progressive=True, subsampling=2)
        while os.path.getsize(dst) > MAX_BYTES and quality > 60:
            quality -= 3
            im.save(dst, "JPEG", quality=quality, optimize=True, progressive=True, subsampling=2)
    print(f"{os.path.basename(dst)}: {os.path.getsize(dst)} bytes (q{quality})")
    if os.path.getsize(dst) > MAX_BYTES:
        print(f"still over {MAX_BYTES} bytes", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
