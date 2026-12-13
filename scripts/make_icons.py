#!/usr/bin/env python3
"""Render the master OpenTabPilot SVG logo into the PNG icon sizes the
Chromium manifest requires.

All icons come from assets/branding/logo.svg — the single brand source — so no
platform ever ships a re-drawn mark.

Uses headless Chrome/Edge for a faithful SVG rasterisation; falls back with a
clear error if no Chromium binary is available.
"""
from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BRANDING = ROOT / "assets" / "branding"
LOGO = BRANDING / "logo.svg"
SIZES = (16, 32, 48, 128)

CHROMIUM_CANDIDATES = (
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
)


def find_chromium() -> str:
    for candidate in CHROMIUM_CANDIDATES:
        if Path(candidate).is_file():
            return candidate
    for name in ("google-chrome", "chromium", "chromium-browser", "chrome"):
        found = shutil.which(name)
        if found:
            return found
    raise SystemExit(
        "No Chromium binary found. Install Chrome/Edge or provide PNG icons generated "
        "from assets/branding/logo.svg."
    )


def render(size: int, chromium: str) -> Path:
    target = BRANDING / f"icon-{size}.png"

    # Scratch space stays inside the repository: headless Chromium cannot always
    # write to the system temp directory under a restricted sandbox.
    scratch = ROOT / ".build" / "icon-scratch"
    if scratch.exists():
        shutil.rmtree(scratch)
    scratch.mkdir(parents=True)

    try:
        (scratch / "logo.svg").write_text(LOGO.read_text(encoding="utf-8"), encoding="utf-8")
        (scratch / "index.html").write_text(
            "<!doctype html><meta charset='utf-8'>"
            "<style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}"
            f"img{{display:block;width:{size}px;height:{size}px}}</style>"
            "<img src='logo.svg'>",
            encoding="utf-8",
        )

        output = scratch / f"icon-{size}.png"
        subprocess.run(
            [
                chromium,
                "--headless=new",
                "--disable-gpu",
                "--hide-scrollbars",
                "--no-first-run",
                "--no-default-browser-check",
                f"--user-data-dir={scratch / 'profile'}",
                "--force-device-scale-factor=1",
                "--default-background-color=00000000",
                f"--window-size={size},{size}",
                f"--screenshot={output}",
                (scratch / "index.html").as_uri(),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )

        if not output.is_file():
            raise SystemExit(f"Chromium did not produce icon-{size}.png")

        shutil.copyfile(output, target)
    finally:
        shutil.rmtree(scratch, ignore_errors=True)

    return target


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate PNG icons from the master logo")
    parser.add_argument("--force", action="store_true", help="re-render even if icons exist")
    args = parser.parse_args()

    if not LOGO.is_file():
        raise SystemExit(f"Missing master logo: {LOGO}")

    chromium = find_chromium()
    print(f"Rasterising {LOGO.name} with {chromium}")

    for size in SIZES:
        target = BRANDING / f"icon-{size}.png"
        if target.is_file() and not args.force:
            print(f"  icon-{size}.png exists (use --force to re-render)")
            continue
        render(size, chromium)
        print(f"  icon-{size}.png  {target.stat().st_size} bytes")

    return 0


if __name__ == "__main__":
    sys.exit(main())
