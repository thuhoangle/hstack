"""Move video URLs that `gh pr edit --attach` appended to a PR body into the cells that name them.

`--attach` rewrites `![x](./x.png)` in place, but a bare `./x.mp4` line stays as it is and the
video's URL is appended on its own line at the end of the body. This script takes the trailing
`user-attachments` URLs, pairs them with the videos in `--attach` order, checks each pair by
download size, puts each URL on its `./x.mp4` line and drops the trailing copies.

Usage: python3 place-videos.py <body.md> <video.mp4>...   (videos in the order they were attached)
"""

import re
import sys
import urllib.request
from pathlib import Path

URL = re.compile(r"^https://github\.com/user-attachments/assets/[0-9a-f-]+$")


def trailing_urls(lines: list[str]) -> tuple[list[str], int]:
    """Returns the URL lines at the end of the body, in order, and where that block starts."""
    urls: list[str] = []
    start = len(lines)
    for i in range(len(lines) - 1, -1, -1):
        line = lines[i].strip()
        if not line:
            continue
        if not URL.match(line):
            break
        urls.insert(0, line)
        start = i
    return urls, start


def remote_size(url: str) -> int:
    with urllib.request.urlopen(url, timeout=60) as response:
        return len(response.read())


def main() -> int:
    if len(sys.argv) < 3:
        print(__doc__, file=sys.stderr)
        return 2
    body_path = Path(sys.argv[1])
    videos = [Path(v) for v in sys.argv[2:]]
    lines = body_path.read_text().split("\n")
    urls, start = trailing_urls(lines)
    if len(urls) != len(videos):
        print(f"found {len(urls)} trailing attachment URLs for {len(videos)} videos: "
              "pass the videos in the same order as --attach, or place them by hand", file=sys.stderr)
        return 1

    body = lines[:start]
    for video, url in zip(videos, urls, strict=True):
        local, remote = video.stat().st_size, remote_size(url)
        if local != remote:
            print(f"{video.name} is {local} bytes but {url} is {remote}: order differs from "
                  "--attach, nothing written", file=sys.stderr)
            return 1
        ref = f"./{video.name}"
        hits = [i for i, line in enumerate(body) if line.strip() == ref]
        if len(hits) != 1:
            print(f"expected one line '{ref}' in the body, found {len(hits)}", file=sys.stderr)
            return 1
        body[hits[0]] = url
        print(f"{video.name} -> {url}")

    body_path.write_text("\n".join(body).rstrip() + "\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
