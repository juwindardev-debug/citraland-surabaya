"""Convert CitraLand OKLCH tokens -> sRGB hex (stdlib only).

Writes both themes for the WCAG gate:
    tokens.json        (light, default)
    tokens-dark.json   (evening/dark)

contrast.py only understands hex. Run after any palette change:
    py replica/design/oklch_to_hex.py
"""
import json
import math


def oklch_to_hex(L, C, H):
    h = math.radians(H)
    a = C * math.cos(h)
    b = C * math.sin(h)
    l_ = L + 0.3963377774 * a + 0.2158037573 * b
    m_ = L - 0.1055613458 * a - 0.0638541728 * b
    s_ = L - 0.0894841775 * a - 1.2914855480 * b
    l, m, s = l_ ** 3, m_ ** 3, s_ ** 3
    r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    bb = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s

    def gamma(c):
        c = max(0.0, min(1.0, c))
        return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055

    r, g, bb = gamma(r), gamma(g), gamma(bb)
    return "#%02x%02x%02x" % (round(r * 255), round(g * 255), round(bb * 255))


# LIGHT (default) — from docs/04-design-system.md
LIGHT = {
    "bg": (0.97, 0.006, 95),
    "surface": (0.99, 0.004, 95),
    "surface-2": (0.94, 0.008, 95),
    "border": (0.86, 0.012, 95),
    "border-strong": (0.62, 0.02, 95),
    "fg": (0.26, 0.02, 155),
    "muted": (0.48, 0.02, 155),
    "primary": (0.42, 0.07, 158),
    "primary-foreground": (0.98, 0.01, 95),
    "accent": (0.66, 0.10, 70),
    "accent-foreground": (0.16, 0.03, 70),
    "accent-text": (0.52, 0.09, 70),
    "success": (0.46, 0.13, 150),
    "info": (0.44, 0.13, 245),
    "warning": (0.47, 0.13, 70),
    "danger": (0.49, 0.19, 25),
}

# DARK "evening"
DARK = {
    "bg": (0.17, 0.012, 155),
    "surface": (0.21, 0.014, 155),
    "surface-2": (0.25, 0.016, 155),
    "border": (0.34, 0.016, 155),
    "border-strong": (0.52, 0.02, 155),
    "fg": (0.95, 0.006, 95),
    "muted": (0.72, 0.012, 95),
    "primary": (0.78, 0.10, 158),
    "primary-foreground": (0.18, 0.02, 155),
    "accent": (0.80, 0.10, 78),
    "accent-foreground": (0.20, 0.03, 78),
    "accent-text": (0.80, 0.10, 78),
    "success": (0.72, 0.13, 150),
    "info": (0.70, 0.12, 245),
    "warning": (0.80, 0.13, 78),
    "danger": (0.66, 0.17, 25),
}

PAIRS = [
    ["fg", "bg"],
    ["fg", "surface"],
    ["fg", "surface-2"],
    ["muted", "bg"],
    ["muted", "surface"],
    ["primary", "bg"],
    ["primary-foreground", "primary"],
    ["accent-text", "bg"],
    ["accent-text", "surface"],
    ["accent-foreground", "accent"],
    ["success", "bg"],
    ["info", "bg"],
    ["warning", "bg"],
    ["danger", "bg"],
    ["border-strong", "bg", "ui"],
    ["accent-text", "bg", "ui"],
]


def build(tokens):
    return {"color": {k: oklch_to_hex(*v) for k, v in tokens.items()}, "pairs": PAIRS}


def main():
    with open("replica/design/tokens.json", "w", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(build(LIGHT), indent=2))
    with open("replica/design/tokens-dark.json", "w", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(build(DARK), indent=2))
    print("wrote tokens.json / tokens-dark.json")


if __name__ == "__main__":
    main()
