"""Draws the still layers of a before/after showcase frame.

Two frames: phone (1920x1080, two phones) and browser (2160x2160, two browser windows for a web
app). Writes into the work dir: overlay.png (background, caption, frames with see-through
screens, Before/After pills), slowmo-tag.png, and geometry.env for compose.sh and still.sh.
ffmpeg here has no drawtext filter, so every piece of text is drawn here with PIL.
"""

import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1920, 1080
BG = (250, 250, 250, 255)
BEZEL = 10
SANS = "/System/Library/Fonts/SFNS.ttf"
# Phone screen size and top edge: smaller when a caption takes the top of the frame.
LAYOUT_WITH_CAPTION = {"screen": (342, 740), "top": 196, "gap": 290, "radius": 44}
LAYOUT_BARE = {"screen": (372, 806), "top": 96, "gap": 300, "radius": 48}

# Browser frame: a 1440x900 recording fills the 902x564 screen (both 16:10).
BW = BH = 2160
WIN = {"w": 950, "h": 680, "top": 850, "lefts": (100, 1110), "radius": 44}
CHROME_H = 68
WIN_PAD = 24
SCREEN_RADIUS = 26
PILL_COLORS = {"Before": (217, 114, 110), "After": (120, 196, 138)}
SLOWMO_BG, SLOWMO_FG = (250, 212, 72), (27, 27, 27)


def font(size, weight="Regular"):
    f = ImageFont.truetype(SANS, size)
    f.set_variation_by_name(weight)
    return f


def screen_boxes(layout):
    sw, sh = layout["screen"]
    boxes = []
    for cx in (W // 2 - layout["gap"], W // 2 + layout["gap"]):
        x0 = cx - sw // 2
        boxes.append((x0, layout["top"], x0 + sw, layout["top"] + sh))
    return boxes


def draw_caption(draw, title, subtitle):
    draw.text((W / 2, 70), title, font=font(44, "Semibold"), fill=(24, 24, 27), anchor="mm")
    if subtitle:
        draw.text((W / 2, 124), subtitle, font=font(26), fill=(113, 113, 122), anchor="mm")


def draw_pill(draw, cx, top, label, bg, fg):
    f = font(26, "Medium")
    w, h = draw.textlength(label, font=f) + 44, 48
    draw.rounded_rectangle((cx - w / 2, top, cx + w / 2, top + h), radius=h / 2, fill=bg)
    draw.text((cx, top + h / 2), label, font=f, fill=fg, anchor="mm")


def phone_shadows(boxes, radius):
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(shadow)
    for x0, y0, x1, y1 in boxes:
        draw.rounded_rectangle(
            (x0 - BEZEL, y0 - BEZEL + 14, x1 + BEZEL, y1 + BEZEL + 14), radius + BEZEL, fill=(0, 0, 0, 38)
        )
    return shadow.filter(ImageFilter.GaussianBlur(22))


def overlay(layout, title, subtitle):
    boxes = screen_boxes(layout)
    radius = layout["radius"]
    top = Image.new("RGBA", (W, H), BG)
    top.alpha_composite(phone_shadows(boxes, radius))
    draw = ImageDraw.Draw(top)
    for x0, y0, x1, y1 in boxes:
        draw.rounded_rectangle(
            (x0 - BEZEL, y0 - BEZEL, x1 + BEZEL, y1 + BEZEL),
            radius + BEZEL,
            fill=(255, 255, 255, 255),
            outline=(228, 228, 231, 255),
            width=2,
        )

    hole = Image.new("L", (W, H), 0)
    hole_draw = ImageDraw.Draw(hole)
    # Pillow includes x1/y1 in the shape: stop one pixel short so the hole is exactly SCREEN_W x SCREEN_H.
    for x0, y0, x1, y1 in boxes:
        hole_draw.rounded_rectangle((x0, y0, x1 - 1, y1 - 1), radius, fill=255)
    alpha = top.getchannel("A")
    alpha.paste(0, mask=hole)
    top.putalpha(alpha)

    draw = ImageDraw.Draw(top)
    if title:
        draw_caption(draw, title, subtitle)
    pill_top = boxes[0][3] + BEZEL + 30
    left_cx = (boxes[0][0] + boxes[0][2]) / 2
    right_cx = (boxes[1][0] + boxes[1][2]) / 2
    draw_pill(draw, left_cx, pill_top, "Before", PILL_COLORS["Before"], (255, 255, 255))
    draw_pill(draw, right_cx, pill_top, "After", PILL_COLORS["After"], (255, 255, 255))
    return top


def wrap(draw, text, f, width):
    lines, line = [], ""
    for word in text.split():
        candidate = f"{line} {word}".strip()
        if line and draw.textlength(candidate, font=f) > width:
            lines.append(line)
            line = word
        else:
            line = candidate
    return lines + [line] if line else lines


def browser_screens():
    sw, sh = WIN["w"] - 2 * WIN_PAD, WIN["h"] - CHROME_H - 2 * WIN_PAD
    top = WIN["top"] + WIN_PAD + CHROME_H
    return [(x + WIN_PAD, top, x + WIN_PAD + sw, top + sh) for x in WIN["lefts"]]


def draw_window(draw, x):
    y, w, h, r = WIN["top"], WIN["w"], WIN["h"], WIN["radius"]
    draw.rounded_rectangle((x, y, x + w - 1, y + h - 1), r, fill=(251, 251, 251), outline=(233, 233, 233), width=4)
    draw.rounded_rectangle((x + 20, y + 20, x + w - 21, y + h - 21), 30, outline=(228, 228, 228), width=4)
    cx0, cy0, cx1 = x + WIN_PAD, y + WIN_PAD, x + w - WIN_PAD - 1
    draw.rounded_rectangle(
        (cx0, cy0, cx1, cy0 + CHROME_H - 1), SCREEN_RADIUS, fill=(255, 255, 255), corners=(True, True, False, False)
    )
    draw.rectangle((cx0, cy0 + CHROME_H - 2, cx1, cy0 + CHROME_H - 1), fill=(236, 236, 236))
    for i in range(3):
        dx = cx0 + 28 + i * 30
        draw.ellipse((dx, cy0 + 26, dx + 15, cy0 + 41), fill=(224, 224, 224))


def browser_overlay(title, subtitle):
    top = Image.new("RGBA", (BW, BH), BG)
    draw = ImageDraw.Draw(top)
    for x in WIN["lefts"]:
        draw_window(draw, x)
    hole = Image.new("L", (BW, BH), 0)
    hole_draw = ImageDraw.Draw(hole)
    for x0, y0, x1, y1 in browser_screens():
        hole_draw.rounded_rectangle(
            (x0, y0, x1 - 1, y1 - 1), SCREEN_RADIUS, fill=255, corners=(False, False, True, True)
        )
    alpha = top.getchannel("A")
    alpha.paste(0, mask=hole)
    top.putalpha(alpha)

    if title:
        draw.text((BW / 2, 446), title, font=font(76, "Semibold"), fill=(27, 27, 27), anchor="mm")
    sub_font = font(40)
    for i, line in enumerate(wrap(draw, subtitle, sub_font, BW - 520)):
        draw.text((BW / 2, 559 + i * 58), line, font=sub_font, fill=(107, 107, 107), anchor="mm")
    pill_font = font(44)
    for x, label in zip(WIN["lefts"], ("Before", "After")):
        cx = x + WIN["w"] / 2
        draw.rounded_rectangle((cx - 110, 1620, cx + 110, 1712), radius=46, fill=PILL_COLORS[label])
        draw.text((cx, 1666), label, font=pill_font, fill=(255, 255, 255), anchor="mm")
    return top


def slowmo_tag(canvas, cy, size, label):
    """A yellow pill centred between the two screens; compose.sh shows it only during the slow part."""
    cw, ch = canvas
    tag = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    draw = ImageDraw.Draw(tag)
    f = font(size, "Medium")
    w, h = draw.textlength(label, font=f) + size * 1.6, size * 1.8
    draw.rounded_rectangle((cw / 2 - w / 2, cy - h / 2, cw / 2 + w / 2, cy + h / 2), radius=h / 2, fill=SLOWMO_BG)
    draw.text((cw / 2, cy), label, font=f, fill=SLOWMO_FG, anchor="mm")
    return tag


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("work_dir", type=Path)
    parser.add_argument("--title", default="", help="what changed, in the user's words")
    parser.add_argument("--subtitle", default="", help="how after differs from before")
    parser.add_argument("--frame", choices=("phone", "browser"), default="phone", help="browser: a web app")
    parser.add_argument("--slowmo-label", default="Slow motion 0.5×", help="in the caption's language")
    args = parser.parse_args()
    if args.subtitle and not args.title:
        parser.error("--subtitle needs a --title")

    args.work_dir.mkdir(parents=True, exist_ok=True)
    if args.frame == "browser":
        browser_overlay(args.title, args.subtitle).save(args.work_dir / "overlay.png")
        left, right = browser_screens()
        canvas, tag_size = (BW, BH), 40
    else:
        layout = LAYOUT_WITH_CAPTION if args.title else LAYOUT_BARE
        overlay(layout, args.title, args.subtitle).save(args.work_dir / "overlay.png")
        left, right = screen_boxes(layout)
        canvas, tag_size = (W, H), 24
    sw, sh = left[2] - left[0], left[3] - left[1]
    tag = slowmo_tag(canvas, left[1] + sh / 2, tag_size, args.slowmo_label)
    tag.save(args.work_dir / "slowmo-tag.png")
    (args.work_dir / "geometry.env").write_text(
        f"CANVAS_W={canvas[0]}\nCANVAS_H={canvas[1]}\nBG=0x{BG[0]:02X}{BG[1]:02X}{BG[2]:02X}\n"
        f"SCREEN_W={sw}\nSCREEN_H={sh}\nSCREEN_TOP={left[1]}\nLEFT_X={left[0]}\nRIGHT_X={right[0]}\n"
    )
    print(f"wrote overlay.png, slowmo-tag.png, geometry.env to {args.work_dir}")


if __name__ == "__main__":
    main()
