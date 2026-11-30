from pathlib import Path
from PIL import Image, ImageDraw

S = 4
N = 256 * S
out = Path(r"C:\Users\samsung\Projek\Tools Windows\Scoop-app\build")
out.mkdir(parents=True, exist_ok=True)


def px(v):
    return int(round(v * S))


def box(values):
    return tuple(px(v) for v in values)


img = Image.new("RGBA", (N, N), (0, 0, 0, 0))
draw = ImageDraw.Draw(img)

# Gradasi latar biru.
atas = (37, 99, 235)
bawah = (15, 23, 42)
for y in range(N):
    t = y / (N - 1)
    warna = tuple(int(atas[i] + (bawah[i] - atas[i]) * t) for i in range(3))
    draw.line((0, y, N, y), fill=warna + (255,))

# Topeng rounded square supaya sudut transparan.
topeng = Image.new("L", (N, N), 0)
ImageDraw.Draw(topeng).rounded_rectangle(box((8, 8, 248, 248)), radius=px(54), fill=255)
img.putalpha(topeng)
draw = ImageDraw.Draw(img)

# Gagang ember.
draw.arc(
    box((70, 75, 186, 140)),
    start=180,
    end=360,
    fill=(255, 255, 255, 255),
    width=px(10),
)

# Badan ember.
draw.polygon(
    [px(72), px(107), px(184), px(107), px(166), px(200), px(90), px(200)],
    fill=(255, 255, 255, 255),
)
draw.line(
    [px(72), px(107), px(184), px(107)],
    fill=(219, 234, 254, 255),
    width=px(3),
)

# Tiga baris daftar aplikasi.
for y in (140, 160, 180):
    draw.rounded_rectangle(
        box((97, y - 4, 158, y + 4)),
        radius=px(4),
        fill=(30, 64, 175, 255),
    )

# Lencana centang hijau.
draw.ellipse(box((161, 166, 219, 224)), fill=(34, 197, 94, 255))
draw.line(
    [px(176), px(195), px(186), px(205), px(204), px(184)],
    fill=(255, 255, 255, 255),
    width=px(11),
    joint="curve",
)
for titik in ((176, 195), (186, 205), (204, 184)):
    x, y = px(titik[0]), px(titik[1])
    r = px(6)
    draw.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, 255))

kecil = img.resize((256, 256), Image.Resampling.LANCZOS)
kecil.save(out / "icon.png")
kecil.save(
    out / "icon.ico",
    format="ICO",
    sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
)
print("ikon dibuat:", out / "icon.ico", (out / "icon.ico").stat().st_size, "bytes")
