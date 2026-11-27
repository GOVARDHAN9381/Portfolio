#!/usr/bin/env python3
"""Generate lightweight SVG posters for the six scene videos.
Posters show before a video's first frame paints — keeps scenes
from flashing black while footage loads (and while clips don't
exist yet). Run: python3 scripts/make-posters.py
"""
import os

SCENES = {
    "hero": ("00", "COLD OPEN"),
    "about": ("01", "CLOSE-UP"),
    "services": ("02", "SERVICE BAY"),
    "skills": ("03", "PROFICIENCY MATRIX"),
    "process": ("04", "WORKING PROTOCOL"),
    "contact": ("06", "FINAL TRANSMISSION"),
}

W, H = 1280, 720
TPL = """<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">
  <defs>
    <radialGradient id="glow" cx="50%" cy="42%" r="72%">
      <stop offset="0%" stop-color="#0a1622"/>
      <stop offset="55%" stop-color="#050a12"/>
      <stop offset="100%" stop-color="#02030a"/>
    </radialGradient>
    <linearGradient id="line" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#22d3ee" stop-opacity="0"/>
      <stop offset=".5" stop-color="#22d3ee" stop-opacity=".5"/>
      <stop offset="1" stop-color="#22d3ee" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="{w}" height="{h}" fill="url(#glow)"/>
  {rays}
  {rows}
  <rect x="0" y="{hy}" width="{w}" height="2" fill="#22d3ee" opacity="0.5"/>
  <rect x="0" y="{hyup}" width="{w}" height="60" fill="url(#line)" opacity="0.4"/>
  <text x="{cx}" y="{ty}" font-family="monospace" font-size="26" letter-spacing="14" fill="#67e8f9" opacity="0.85" text-anchor="middle">SCENE {num} — {label}</text>
  <text x="{cx}" y="{ty2}" font-family="monospace" font-size="13" letter-spacing="6" fill="#3b7f96" text-anchor="middle">AWAITING FOOTAGE / PUBLIC/VIDEOS/{slug}.MP4</text>
</svg>
"""


def svg_for(slug: str, num: str, label: str) -> str:
    hy = int(H * 0.52)
    parts_r, parts_rv = [], []
    cx = W // 2
    for i in range(-11, 12):
        spread = (i / 11) * (W * 0.8)
        op = 0.10 if i % 3 == 0 else 0.06
        parts_r.append(
            f'<line x1="{cx + spread * 0.06:.0f}" y1="{hy}" x2="{cx + spread:.0f}" y2="{H}" stroke="#22d3ee" stroke-opacity="{op}"/>'
        )
    rows = []
    for k in range(1, 9):
        f = k / 9
        y = hy + (H - hy) * (f ** 2.6)
        rows.append(
            f'<line x1="0" y1="{y:.0f}" x2="{W}" y2="{y:.0f}" stroke="#22d3ee" stroke-opacity="{f * 0.28:.2f}"/>'
        )
    ty = int(H * 0.30)
    ty2 = ty + 44
    return TPL.format(
        w=W, h=H, hy=hy, hyup=hy - 31, cx=cx, ty=ty, ty2=ty2,
        rays="\n  ".join(parts_r), rows="\n  ".join(rows),
        num=num, label=label, slug=slug,
    )


out = "/home/z/my-project/public/posters"
os.makedirs(out, exist_ok=True)
for slug, (num, label) in SCENES.items():
    path = os.path.join(out, f"{slug}.svg")
    with open(path, "w") as f:
        f.write(svg_for(slug, num, label))
    print("wrote", path, os.path.getsize(path), "bytes")
