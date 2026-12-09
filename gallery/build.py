#!/usr/bin/env python3
"""Draw every gallery/<name>.txt as gallery/<name>.svg and list them in both READMEs.

Run from the repo root after adding a pet:  python3 gallery/build.py
The "by" line comes from a comment in the pet file:  # by: your-github-name
"""
import glob, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
START, END = "<!-- gallery:start -->", "<!-- gallery:end -->"


def read_pet(path):
    name, by, colors, grid, take = None, None, {}, [], 0
    for line in open(path, encoding="utf-8").read().splitlines():
        if take:
            grid.append(line.ljust(12, ".")[:12]); take -= 1; continue
        m = re.match(r"#\s*by:\s*(\S+)", line)
        if m: by = m.group(1)
        parts = line.split()
        if not parts or parts[0].startswith("#"): continue
        if parts[0] == "name" and len(parts) > 1: name = parts[1]
        elif parts[0] == "color" and len(parts) > 2: colors[parts[1]] = "#" + parts[2].lstrip("#")
        elif parts[0] == "grid" and not grid: take = 12
    if len(grid) != 12: raise SystemExit(f"{path}: needs a 'grid' line followed by 12 rows")
    return name or os.path.basename(path)[:-4], by, colors, grid


def svg(colors, grid):
    cells = "".join(
        f'<rect x="{x + 2}" y="{y + 2}" width="1" height="1" fill="{colors[ch]}"/>'
        for y, row in enumerate(grid) for x, ch in enumerate(row) if ch in colors)
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="160" height="160" shape-rendering="crispEdges">'
            f'<rect width="16" height="16" rx="2.5" fill="#171718"/>{cells}</svg>\n')


def main():
    pets = []
    for path in sorted(glob.glob(os.path.join(HERE, "*.txt")), key=lambda p: (os.path.basename(p) != "pip.txt", p)):
        slug = os.path.basename(path)[:-4]
        name, by, colors, grid = read_pet(path)
        open(os.path.join(HERE, slug + ".svg"), "w", encoding="utf-8").write(svg(colors, grid))
        pets.append((slug, name, by))
    for readme, prefix in ((os.path.join(ROOT, "README.md"), "gallery/"), (os.path.join(HERE, "README.md"), "")):
        cells = []
        for slug, name, by in pets:
            credit = f'<br><sub>by <a href="https://github.com/{by}">{by}</a></sub>' if by else ""
            cells.append(f'<td align="center"><a href="{prefix}{slug}.txt"><img src="{prefix}{slug}.svg" width="96" alt="{name}"></a><br><b>{name}</b>{credit}</td>')
        rows = ["<tr>" + "".join(cells[i:i + 6]) + "</tr>" for i in range(0, len(cells), 6)]
        table = "<table>\n" + "\n".join(rows) + "\n</table>"
        text = open(readme, encoding="utf-8").read()
        if START not in text: raise SystemExit(f"{readme}: gallery markers missing")
        text = text[:text.index(START)] + START + "\n" + table + "\n" + text[text.index(END):]
        open(readme, "w", encoding="utf-8").write(text)
    print(f"{len(pets)} pet(s) drawn")


if __name__ == "__main__":
    main()
