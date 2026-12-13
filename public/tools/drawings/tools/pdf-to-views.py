#!/usr/bin/env python3
"""Extract front/side/top line-art from a SolidWorks-exported drawing sheet (PDF)
into a JSON file the viewer can load directly (a `views` drawing entry).

The sheet is expected to lay out five orthographic views in a cross (front in
the middle, top above it, bottom below it, one side view on each flank) plus
an isometric pictorial off to one side — the standard SolidWorks drawing
template this project's sheets use. The view geometry is drawn in black;
the sheet border/title-block grid is a lighter gray, so it's filtered out by
color rather than by position, which is what lets this work unmodified
across every sheet instead of needing per-file tuning.

Usage:
    pip install pymupdf
    python3 pdf-to-views.py <outDir> <file.pdf> [...more PDFs]

Writes <outDir>/<slug>.json for each PDF, where <slug> is the PDF's
lowercased basename (e.g. HTS-100.pdf -> hts-100.json).
"""
import json
import re
import sys

import fitz  # PyMuPDF

PT_TO_MM = 25.4 / 72.0
BLACK_MAX = 0.25  # paths with max(r,g,b) below this are "ink"; the sheet frame is light gray


def read_scale(page):
    m = re.search(r"SCALE\s*:?\s*(\d+)\s*:\s*(\d+)", page.get_text(), re.I)
    if not m:
        return 1.0
    drawn, real = int(m.group(1)), int(m.group(2))
    return real / drawn


def black_paths(page):
    return [p for p in page.get_drawings() if p.get("color") and max(p["color"]) < BLACK_MAX]


def cluster(paths):
    """Union-find by bbox overlap: separate views never touch on these sheets,
    so this only ever merges a view's own nested sub-paths into it."""
    n = len(paths)
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb

    rects = [p["rect"] for p in paths]
    for i in range(n):
        for j in range(i + 1, n):
            if rects[i].intersects(rects[j]):
                union(i, j)

    groups = {}
    for i in range(n):
        groups.setdefault(find(i), []).append(i)

    out = []
    for idxs in groups.values():
        rect = fitz.Rect(paths[idxs[0]]["rect"])
        segs = []
        for i in idxs:
            rect |= paths[i]["rect"]
            for item in paths[i]["items"]:
                if item[0] == "l":
                    segs.append((item[1], item[2]))
        out.append({"rect": rect, "segs": segs})
    return out


def same_col(a, b, tol=4):
    return abs(a.x0 - b.x0) < tol and abs(a.x1 - b.x1) < tol


def same_row(a, b, tol=4):
    return abs(a.y0 - b.y0) < tol and abs(a.y1 - b.y1) < tol


def classify(groups):
    """Front = the one group sharing a column with another (top/bottom) AND
    a row with another (left/right side). Everything else that never pairs
    up (the isometric pictorial, usually) is ignored."""
    n = len(groups)
    front_i = None
    for i in range(n):
        has_col = any(j != i and same_col(groups[i]["rect"], groups[j]["rect"]) for j in range(n))
        has_row = any(j != i and same_row(groups[i]["rect"], groups[j]["rect"]) for j in range(n))
        if has_col and has_row:
            front_i = i
            break
    if front_i is None:
        raise RuntimeError(f"couldn't find a front view among {[tuple(g['rect']) for g in groups]}")

    front = groups[front_i]
    top = bottom = left = right = None
    for j, g in enumerate(groups):
        if j == front_i:
            continue
        if same_col(front["rect"], g["rect"]):
            if g["rect"].y0 < front["rect"].y0:
                top = g
            else:
                bottom = g
        elif same_row(front["rect"], g["rect"]):
            if g["rect"].x0 < front["rect"].x0:
                left = g
            else:
                right = g
    side = right or left
    return {"front": front, "side": side, "top": top}


def to_view_json(group, scale):
    if not group:
        return []
    rect = group["rect"]
    cx, cy = (rect.x0 + rect.x1) / 2, (rect.y0 + rect.y1) / 2
    out = []
    for p1, p2 in group["segs"]:
        out += [
            round((p1.x - cx) * PT_TO_MM * scale, 2),
            round((cy - p1.y) * PT_TO_MM * scale, 2),  # flip y: PDF is top-down, screen space is bottom-up
            round((p2.x - cx) * PT_TO_MM * scale, 2),
            round((cy - p2.y) * PT_TO_MM * scale, 2),
        ]
    return out


def convert(pdf_path, out_dir):
    doc = fitz.open(pdf_path)
    page = doc[0]
    scale = read_scale(page)
    groups = cluster(black_paths(page))
    views = classify(groups)
    data = {k: to_view_json(v, scale) for k, v in views.items()}

    slug = re.sub(r"[^a-z0-9]+", "-", pdf_path.rsplit("/", 1)[-1].rsplit(".", 1)[0].lower()).strip("-")
    out_path = f"{out_dir.rstrip('/')}/{slug}.json"
    with open(out_path, "w") as f:
        json.dump(data, f, separators=(",", ":"))
    counts = {k: len(v) // 4 for k, v in data.items()}
    print(f"{pdf_path} -> {out_path}  (scale 1:{1/scale:.3g})  segments {counts}")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    out_dir, pdfs = sys.argv[1], sys.argv[2:]
    for pdf in pdfs:
        convert(pdf, out_dir)
