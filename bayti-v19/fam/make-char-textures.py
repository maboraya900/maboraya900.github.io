#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يولّد تكسترات شخصيات الدكان من تكسترة يوسف الأصلية (fam/boy.glb).

الجسم والتكسترة من موديل يوسف نفسه — مفيش أي أصل مدفوع.
بنعيد تلوين القميص/الكم/البنطلون/الجزمة مع الحفاظ على الإضاءة والتجاعيد
(نسبة سطوع كل بكسل لمتوسط سطوع المنطقة)، وبنرسم فوقها تفاصيل تخلي كل
شخصية لبسها مختلف فعلاً: ياقة، أزرار، جيوب، خطوط، حزام، شعار.

الراس: تكسترة تانية (cm001_head) فيها الوش والشعر — بنغيّر لون الشعر بس،
من غير ما نلمس الوش ولا العين ولا الحواجب.

الاستخدام: python3 make-char-textures.py  (من جوّه مجلد fam)
"""
import colorsys
import os
import struct
import sys

from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
S = 512

# ---- حدود جزر التكسترة (اتأكدت من شبكة مرسومة على الصورة) ----
SHIRT_U = (160, 352)          # جزيرة القميص في النص
SHIRT_V = (6, 414)
SLEEVE_V = (200, 420)         # الكمين على الجناب
JEANS_V = (0, 226)
SHOE_V = 352
# مكانين في تكسترة يوسف الأصلية لازم يتنضفوا: مطبوعة السفينة على الصدر،
# والجيبة الغامقة اللي فوقها — الاتنين بيتشالوا بالكامل عشان القميص يطلع سادة.
PRINT_BOXES = [(206, 262, 306, 360), (218, 220, 284, 262)]

# ---- الشخصيات ----
CHARS = {
    'captain': dict(
        shirt='#b6352c', sleeve='#f2efe8', trousers='#2a3550', shoes='#23262b',
        hair='#171310',
        ops=[('collar', 12, 44, '#f2efe8')],
    ),
    'artist': dict(
        shirt='#e0a12c', sleeve='#e0a12c', trousers='#2f4a6b', shoes='#f2efe6',
        hair='#4a2f1d',
        ops=[('collar', 12, 38, '#c98a1c'),
             ('pocket', 198, 272, 242, 316, '#c98a1c')],
    ),
    'engineer': dict(
        shirt='#6ea3cf', sleeve='#6ea3cf', trousers='#1f2c44', shoes='#3b2c22',
        hair='#241a12',
        ops=[('collar', 12, 40, '#4a7ba8'),
             ('placket', 249, 263, 34, 402, '#4a7ba8', 4),
             ('pocket', 200, 268, 246, 314, '#5c8dba')],
    ),
    'doctor': dict(
        shirt='#f6f8fa', sleeve='#f6f8fa', trousers='#cbd6e2', shoes='#fbfbfb',
        hair='#120f0c',
        ops=[('collar', 12, 42, '#dbe4ee'),
             ('placket', 249, 263, 36, 402, '#dbe4ee', 5),
             ('pocket', 188, 330, 240, 392, '#e7edf4'),
             ('pocket', 272, 330, 324, 392, '#e7edf4')],
    ),
    'explorer': dict(
        shirt='#b9a273', sleeve='#b9a273', trousers='#6f5a3a', shoes='#5b4632',
        hair='#3a2718',
        ops=[('pocket', 194, 266, 240, 318, '#9d8757'),
             ('pocket', 272, 266, 318, 318, '#9d8757'),
             ('hem', 382, 408, '#4a3a24')],
    ),
    'hero': dict(
        shirt='#1f7a4d', sleeve='#155c3a', trousers='#2b2b2b', shoes='#f5f5f5',
        hair='#241a12',
        ops=[('star', 256, 302, 40, '#f2c14e')],
    ),
}


def hex2rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def luma(px):
    return 0.299 * px[0] + 0.587 * px[1] + 0.114 * px[2]


# ------------------------------------------------------------------ الجسم
def load_body_base():
    base_path = os.path.join(HERE, 'body_base.png')
    if os.path.exists(base_path):
        return Image.open(base_path).convert('RGB')
    import json
    glb = open(os.path.join(HERE, 'boy.glb'), 'rb').read()
    _, _, length = struct.unpack('<III', glb[:12])
    off, chunks = 12, []
    while off < length:
        clen, ctype = struct.unpack('<II', glb[off:off + 8]); off += 8
        chunks.append((ctype, glb[off:off + clen])); off += clen
    j = json.loads(chunks[0][1]); bin_ = chunks[1][1]
    img = [im for im in j['images'] if 'body_color' in (im.get('name') or '')][0]
    bv = j['bufferViews'][img['bufferView']]
    data = bin_[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    return Image.open(__import__('io').BytesIO(data)).convert('RGB')


def load_head_base():
    import json
    glb = open(os.path.join(HERE, 'boy.glb'), 'rb').read()
    _, _, length = struct.unpack('<III', glb[:12])
    off, chunks = 12, []
    while off < length:
        clen, ctype = struct.unpack('<II', glb[off:off + 8]); off += 8
        chunks.append((ctype, glb[off:off + clen])); off += clen
    j = json.loads(chunks[0][1]); bin_ = chunks[1][1]
    img = [im for im in j['images'] if 'head_color' in (im.get('name') or '')][0]
    bv = j['bufferViews'][img['bufferView']]
    data = bin_[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    return Image.open(__import__('io').BytesIO(data)).convert('RGB')


def build_masks(base):
    """shirt / sleeve / trousers / shoes كـ صور L (255 = جوّه المنطقة)"""
    W, H = base.size
    p = base.load()
    shirt = Image.new('L', (W, H), 0)
    sleeve = Image.new('L', (W, H), 0)
    trous = Image.new('L', (W, H), 0)
    shoes = Image.new('L', (W, H), 0)
    sp, slp, tp, hp = shirt.load(), sleeve.load(), trous.load(), shoes.load()
    for y in range(H):
        for x in range(W):
            r, g, b = p[x, y]
            hh, s, v = colorsys.rgb_to_hsv(r / 255.0, g / 255.0, b / 255.0)
            hh *= 360.0
            is_blue = s > 0.45 and 185 <= hh <= 235 and v > 0.12
            if is_blue:
                if SHIRT_U[0] <= x <= SHIRT_U[1] and SHIRT_V[0] <= y <= SHIRT_V[1]:
                    sp[x, y] = 255
                elif SLEEVE_V[0] <= y <= SLEEVE_V[1]:
                    slp[x, y] = 255
            if s <= 0.42 and 175 <= hh <= 228 and 0.12 < v < 0.82 and y <= JEANS_V[1] \
                    and (x < 148 or x > 352):
                tp[x, y] = 255
            if s < 0.16 and v > 0.55 and y > SHOE_V:
                hp[x, y] = 255
    shirt = shirt.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    sleeve = sleeve.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    trous = trous.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
    shoes = shoes.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    return {'shirt': shirt, 'sleeve': sleeve, 'trous': trous, 'shoes': shoes}


def region_mean(base, mask):
    p = base.load(); m = mask.load()
    tot, n = 0.0, 0
    for y in range(S):
        for x in range(S):
            if m[x, y] > 128:
                tot += luma(p[x, y]); n += 1
    return (tot / n) if n else 128.0


def strip_print(base):
    """بيمسح مطبوعة الصدر بالكامل: كل بكسل جوّه الصندوق بياخد تدرّج خطي
    بين القميص اللي على شماله واللي على يمينه (نفس السطر)، وبعدها تنعيم."""
    out = base.copy()
    p, o = base.load(), out.load()
    for (x0, y0, x1, y1) in PRINT_BOXES:
        for y in range(y0, y1 + 1):
            left = p[x0 - 4, y]
            right = p[x1 + 4, y]
            span = float(x1 - x0)
            for x in range(x0, x1 + 1):
                t = (x - x0) / span
                o[x, y] = (int(left[0] + (right[0] - left[0]) * t),
                           int(left[1] + (right[1] - left[1]) * t),
                           int(left[2] + (right[2] - left[2]) * t))
        patch = out.crop((x0, y0, x1 + 1, y1 + 1)).filter(ImageFilter.GaussianBlur(1.6))
        out.paste(patch, (x0, y0))
    return out


# ------------------------------------------------------------------ الرسم
class Painter(object):
    def __init__(self, base):
        self.base = base
        self.out = base.copy()
        self.px_in = base.load()
        self.px_out = self.out.load()

    def paint(self, mask, color, mean, alpha=1.0):
        """بيلوّن المنطقة باللون مع الحفاظ على نسبة سطوع كل بكسل للأصل"""
        t = hex2rgb(color)
        m = mask.load()
        pi, po = self.px_in, self.px_out
        mean = mean or 128.0
        for y in range(S):
            for x in range(S):
                if m[x, y] <= 128:
                    continue
                k = luma(pi[x, y]) / mean
                k = max(0.42, min(1.85, k))
                nr = min(255, int(t[0] * k))
                ng = min(255, int(t[1] * k))
                nb = min(255, int(t[2] * k))
                if alpha >= 1.0:
                    po[x, y] = (nr, ng, nb)
                else:
                    o = po[x, y]
                    po[x, y] = (int(o[0] + (nr - o[0]) * alpha),
                                int(o[1] + (ng - o[1]) * alpha),
                                int(o[2] + (nb - o[2]) * alpha))

    def rect(self, x0, y0, x1, y1, color, mean, clip=None):
        m = Image.new('L', (S, S), 0)
        ImageDraw.Draw(m).rectangle([x0, y0, x1, y1], fill=255)
        if clip is not None:
            m = Image.composite(m, Image.new('L', (S, S), 0), clip)
        self.paint(m, color, mean)

    def circle(self, cx, cy, r, color, mean):
        m = Image.new('L', (S, S), 0)
        ImageDraw.Draw(m).ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
        self.paint(m, color, mean)

    def star(self, cx, cy, r, color, mean):
        import math
        pts = []
        for i in range(10):
            ang = -math.pi / 2 + i * math.pi / 5
            rr = r if i % 2 == 0 else r * 0.42
            pts.append((cx + math.cos(ang) * rr, cy + math.sin(ang) * rr))
        m = Image.new('L', (S, S), 0)
        ImageDraw.Draw(m).polygon(pts, fill=255)
        self.paint(m, color, mean)

    def stripes(self, mask, period, duty, color, mean, phase=0):
        m = Image.new('L', (S, S), 0)
        mp = m.load(); mk = mask.load()
        for y in range(S):
            if ((y + phase) % period) < period * duty:
                for x in range(S):
                    if mk[x, y] > 128:
                        mp[x, y] = 255
        self.paint(m, color, mean)


def shirt_mask_box(mask, u0, u1, v0, v1):
    m = Image.new('L', (S, S), 0)
    ImageDraw.Draw(m).rectangle([u0, v0, u1, v1], fill=255)
    return Image.composite(mask, Image.new('L', (S, S), 0), m)


def make_body(char_id, cfg, clean, masks):
    pt = Painter(clean)
    mean_shirt = region_mean(clean, masks['shirt'])
    mean_sleeve = region_mean(clean, masks['sleeve']) or mean_shirt
    mean_trous = region_mean(clean, masks['trous'])
    mean_shoes = region_mean(clean, masks['shoes'])
    pt.paint(masks['shirt'], cfg['shirt'], mean_shirt)
    pt.paint(masks['sleeve'], cfg['sleeve'], mean_sleeve)
    pt.paint(masks['trous'], cfg['trousers'], mean_trous)
    pt.paint(masks['shoes'], cfg['shoes'], mean_shoes)
    for op in cfg['ops']:
        kind = op[0]
        if kind == 'collar':
            _, v0, v1, col = op
            pt.rect(SHIRT_U[0], v0, SHIRT_U[1], v1, col, mean_shirt, masks['shirt'])
        elif kind == 'hem':
            _, v0, v1, col = op
            pt.rect(SHIRT_U[0], v0, SHIRT_U[1], v1, col, mean_shirt, masks['shirt'])
        elif kind == 'placket':
            _, u0, u1, v0, v1, col, nbtn = op
            pt.rect(u0, v0, u1, v1, col, mean_shirt, masks['shirt'])
            step = (v1 - v0) / float(nbtn + 1)
            for i in range(nbtn):
                pt.circle((u0 + u1) // 2, int(v0 + step * (i + 1)), 3, '#2e3a59', mean_shirt)
        elif kind == 'pocket':
            _, u0, v0, u1, v1, col = op
            pt.rect(u0, v0, u1, v1, col, mean_shirt, masks['shirt'])
            # حرف الجيب: خطين رقيقين
            for yy in (v0, v1):
                pt.rect(u0, yy, u1, yy + 1, '#00000022', mean_shirt, masks['shirt'])
        elif kind == 'stripes':
            _, period, duty, col = op
            pt.stripes(masks['shirt'], period, duty, col, mean_shirt)
    if cfg.get('stripes'):
        period, duty, col = cfg['stripes']
        pt.stripes(masks['shirt'], period, duty, col, mean_shirt)
        pt.stripes(masks['sleeve'], period, duty, col, mean_sleeve)
    for op in cfg['ops']:
        if op[0] == 'star':
            _, cx, cy, r, col = op
            pt.star(cx, cy, r, col, mean_shirt)
    return pt.out


# ------------------------------------------------------------------ الراس
def hair_mask(head):
    m = Image.new('L', (S, S), 0)
    mp = m.load(); p = head.load()
    for y in range(S):
        for x in range(S):
            face = 176 <= x <= 344 and 100 <= y <= 232
            eye = 88 <= x <= 176 and 404 <= y <= 512
            if face or eye:
                continue
            r, g, b = p[x, y]
            l = luma((r, g, b))
            if 8 < l < 105:
                mp[x, y] = 255
    m = m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    return m


def make_head(cfg, head):
    hm = hair_mask(head)
    pt = Painter(head)
    mean = region_mean(head, hm)
    pt.paint(hm, cfg['hair'], mean)
    return pt.out, hm


# ------------------------------------------------------------------ main
def main():
    base = load_body_base()
    clean = strip_print(base)
    masks = build_masks(clean)   # الماسكات من الصورة المنضّفة: مكان المطبوعة بقى قميص
    head = load_head_base()
    for cid, cfg in CHARS.items():
        body = make_body(cid, cfg, clean, masks)
        out = os.path.join(HERE, 'char_%s.png' % cid)
        body.save(out, optimize=True)
        hd, _ = make_head(cfg, head)
        hout = os.path.join(HERE, 'char_%s_head.png' % cid)
        hd.save(hout, optimize=True)
        print('كتبت', out, 'و', hout)
    return 0


if __name__ == '__main__':
    sys.exit(main())
