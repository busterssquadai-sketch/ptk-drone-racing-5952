#!/usr/bin/env python3
"""
Сабсеттинг локальных шрифтов до реально используемых глифов.

Зачем: шрифты — критический ресурс LCP (текст перерисовывается при подмене
веб-шрифта, и LCP сдвигается к моменту загрузки). Полные latin/cyrillic
сабсеты @fontsource весят ~207 КБ; после обрезки по символам сайта — ~98 КБ.

Запуск (нужны fontTools + brotli):
    python3 scripts/subset-fonts.py
Исходники берутся из node_modules/@fontsource-variable/*/files/*.woff2,
результат кладётся в src/fonts/. Повторять после добавления новых символов
(например, новых знаков в контенте) — если какой-то глиф пропал, он
отрисуется системным фолбэком из font-family-стека.
"""
from __future__ import annotations

import glob
import os
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
FONT_DEPS = os.path.join(ROOT, "node_modules", "@fontsource-variable")

# Соответствие: выходной файл → (исходник в @fontsource, набор символов)
PAIRS = [
    ("inter-latin-wght-normal.woff2", "inter/files/inter-latin-wght-normal.woff2", "latin"),
    ("inter-cyrillic-wght-normal.woff2", "inter/files/inter-cyrillic-wght-normal.woff2", "cyr"),
    ("unbounded-latin-wght-normal.woff2", "unbounded/files/unbounded-latin-wght-normal.woff2", "latin"),
    ("unbounded-cyrillic-wght-normal.woff2", "unbounded/files/unbounded-cyrillic-wght-normal.woff2", "cyr"),
    ("jetbrains-mono-latin-wght-normal.woff2", "jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2", "latin"),
    ("jetbrains-mono-cyrillic-wght-normal.woff2", "jetbrains-mono/files/jetbrains-mono-cyrillic-wght-normal.woff2", "cyr"),
]

# Символы, которые всегда должны быть в шрифте (типографика, стрелки, знаки)
EXTRA_LATIN = (
    " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`"
    "abcdefghijklmnopqrstuvwxyz{|}~"
    "©®™°±×÷·•…–—‘’“”„«»№←→↑↓≈≥≤≠−"
)
EXTRA_CYR = "ЁёАБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдежзийклмнопрстуфхцчшщъыьэюя"


def collect_chars() -> tuple[str, str]:
    """Собирает все символы, встречающиеся в исходниках и данных сайта."""
    chars: set[str] = set()
    for pattern in ("src/**/*.tsx", "src/**/*.ts", "src/**/*.json", "src/**/*.css", "src/**/*.svg"):
        for path in glob.glob(os.path.join(ROOT, pattern), recursive=True):
            with open(path, encoding="utf-8") as fh:
                chars.update(fh.read())
    lat = {c for c in chars if ord(c) < 128} | set(EXTRA_LATIN)
    cyr = {c for c in chars if 0x0400 <= ord(c) <= 0x04FF} | set(EXTRA_CYR)
    return "".join(sorted(lat)), "".join(sorted(cyr))


def main() -> int:
    latin, cyr = collect_chars()
    sets = {"latin": latin, "cyr": cyr}
    out_dir = os.path.join(ROOT, "src", "fonts")
    os.makedirs(out_dir, exist_ok=True)
    for out_name, src_rel, kind in PAIRS:
        src = os.path.join(FONT_DEPS, src_rel)
        if not os.path.exists(src):
            print(f"missing source: {src}", file=sys.stderr)
            return 1
        text_file = f"/tmp/ptk-subset-{kind}.txt"
        with open(text_file, "w", encoding="utf-8") as fh:
            fh.write(sets[kind])
        dst = os.path.join(out_dir, out_name)
        subprocess.run(
            [
                "pyftsubset", src,
                f"--text-file={text_file}",
                "--flavor=woff2",
                "--layout-features=kern,liga,ccmp,locl,mark,mkmk",
                f"--output-file={dst}",
            ],
            check=True,
        )
        print(f"✓ {out_name}: {os.path.getsize(src) // 1024} KB → {os.path.getsize(dst) // 1024} KB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
