#!/usr/bin/env python3
"""Check eight-language parity, relative media paths, anchors, and sole-maintainer policy."""
from pathlib import Path
import re
import sys

NEW_SLUG = "authrain-cloud-abdullahformuli/stickman-video-director"
NEW_URL = "https://github.com/authrain-cloud-abdullahformuli/stickman-video-director"
root = Path(__file__).resolve().parents[1]
navigation = (
    ("en", "🇺🇸 EN"), ("zh-CN", "🇨🇳 简中"), ("ja", "🇯🇵 日本語"),
    ("ko", "🇰🇷 한국어"), ("fr", "🇫🇷 FR"), ("pt-BR", "🇧🇷 PT-BR"),
    ("tr", "🇹🇷 TR"), ("id", "🇮🇩 ID"),
)
expected_files = {"README.md", *(f"README.{locale}.md" for locale, _ in navigation)}
assert {p.name for p in root.glob("README*.md")} == expected_files
source = (root / "README.md").read_text()
assert source == (root / "README.en.md").read_text(), "Default homepage must match English"

cn = (root / "README.zh-CN.md").read_text()
def images(text):
    return re.findall(r'<img\b[^>]*\bsrc="([^"]+)"', text)
def anchors(text):
    return re.findall(r'<a id="([^"]+)"></a>', text)

expected_images = images(cn)
assert len(expected_images) == 60 and len(set(expected_images)) == 43, (len(expected_images), len(set(expected_images)))
expected_anchors = anchors(cn)
assert len(expected_anchors) == len(set(expected_anchors))

forbidden = ("kaomei", "AveryRunsAI", "leksautomate", "DeepTime", "star-history", "telegram.me")
selected = sys.argv[1:] or sorted(expected_files)
for name in selected:
    text = (root / name).read_text()
    for bad in forbidden:
        assert bad.lower() not in text.lower(), (name, bad)
    assert "# 🎬 Stickman Video Director" in text, name
    assert "Maintained solely by **Abdullah Formuli**" in text, name
    assert "No external contributions accepted." in text, name
    assert f"https://github.com/'authrain-cloud-abdullahformuli/stickman-video-director'" or NEW_URL in text, name
    assert NEW_URL in text, name
    assert "assets/readme/dark-theme-demo.mp4" in text, name
    assert anchors(text) == expected_anchors, (name, "shared anchors")
    assert images(text) == expected_images, (name, "shared gallery images")
    links = re.findall(r"\]\(([^)]+)\)", text) + re.findall(r'href="([^"]+)"', text)
    known_ids = set(expected_anchors)
    for link in links:
        if link.startswith("#"):
            assert link[1:] in known_ids, (name, "missing anchor", link)
        elif "://" not in link:
            target, _, fragment = link.partition("#")
            assert (root / target).is_file(), (name, "missing file", link)
            if fragment and target.endswith(".md"):
                assert fragment in anchors((root / target).read_text()), (name, link)
    print(f"{name}: parity, media links, anchors, and sole-maintainer checks passed.")

print("All eight language READMEs passed clean parity and sole-maintainer validation.")
