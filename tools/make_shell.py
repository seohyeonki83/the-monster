"""더 몬스터 — 폰 홈 화면용 껍데기(문지기 index.html · manifest · 아이콘) 만들기.  사용: python3 tools/make_shell.py
게임 본체는 game.html 하나. 문지기는 켤 때마다 game.html을 새로 받아 온다 (러닝데드와 같은 방식)."""
import json, pathlib
from PIL import Image, ImageDraw
out = pathlib.Path(__file__).resolve().parent.parent
NAME = '더 몬스터'; BG = '#000000'
game = (out / 'game.html').read_text(encoding='utf8')
head = game[:game.index('<title>')] + f'<title>{NAME}</title>\n<style>html, body {{ margin: 0; height: 100%; background: {BG}; }}</style>\n</head>\n<body>'
(out / 'index.html').write_text(head + """
<script>
fetch('game.html?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.text(); })
  .then(function (t) { document.open(); document.write(t); document.close(); })
  .catch(function () { location.replace('game.html'); });
</script>
</body>
</html>
""", encoding='utf8')
(out / 'manifest.webmanifest').write_text(json.dumps({
    'name': NAME, 'short_name': NAME, 'start_url': './', 'scope': './', 'display': 'fullscreen', 'orientation': 'portrait',
    'background_color': BG, 'theme_color': BG,
    'icons': [{'src': 'icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png'}],
}, ensure_ascii=False, indent=2), encoding='utf8')
def icon(n):                       # 짙은 청록 바탕에 가시 돋친 보라 괴물 + 외눈
    import math
    k = 4; S = n * k; im = Image.new('RGB', (S, S), (11, 20, 24)); d = ImageDraw.Draw(im)
    cx, cy, R = S * .5, S * .52, S * .27
    for i in range(12):
        a = i / 12 * math.tau + .26
        d.polygon([(cx + math.cos(a - .16) * R * .95, cy + math.sin(a - .16) * R * .95), (cx + math.cos(a) * R * 1.42, cy + math.sin(a) * R * 1.42), (cx + math.cos(a + .16) * R * .95, cy + math.sin(a + .16) * R * .95)], fill=(74, 38, 110))
    d.ellipse([cx - R, cy - R, cx + R, cy + R], fill=(150, 80, 215))
    d.ellipse([cx - R * .86, cy - R * .92, cx + R * .7, cy + R * .62], fill=(176, 104, 238))
    e = R * .46; ey = cy - R * .12
    d.ellipse([cx - e, ey - e, cx + e, ey + e], fill=(255, 255, 255))
    d.ellipse([cx - e * .5, ey - e * .62, cx + e * .5, ey + e * .38], fill=(16, 16, 20))
    d.polygon([(cx - R * .5, cy + R * .5), (cx - R * .3, cy + R * .82), (cx - R * .1, cy + R * .55), (cx + R * .1, cy + R * .82), (cx + R * .3, cy + R * .55), (cx + R * .5, cy + R * .8), (cx + R * .6, cy + R * .45)], fill=(240, 230, 208))
    return im.resize((n, n), Image.LANCZOS)
for n in (180, 192, 512): icon(n).save(out / f'icon-{n}.png')
ver = game.split("const VER = '")[1].split("'")[0]
(out / 'version.txt').write_text(ver + '\n')
print(ver)
