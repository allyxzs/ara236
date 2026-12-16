"""Gera print.png e demo.gif do ARA 236 com PIL (preto + verde-lima)."""
import os
from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets")
os.makedirs(RAIZ, exist_ok=True)
FUNDO, CARTAO, LIMA, LIMA2, TEXTO, SUAVE = (
    (7, 10, 4), (38, 54, 16), (163, 230, 53), (101, 163, 13),
    (244, 248, 232), (179, 196, 141))


def fonte(tamanho, negrito=False):
    nome = ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if negrito
            else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
    return ImageFont.truetype(nome, tamanho) if os.path.exists(nome) \
        else ImageFont.load_default()


CONTAS = [("Livros", "R$ 2.700 · 65%", 1.0),
          ("Mobiliário", "R$ 1.200 · 29%", 0.44),
          ("Divulgação", "R$ 250 · 6%", 0.09)]


def cena(progresso=1.0):
    img = Image.new("RGB", (1200, 750), FUNDO)
    d = ImageDraw.Draw(img)
    d.ellipse([800, -340, 1460, 260], fill=(44, 74, 8))
    d.text((48, 36), "ARA 236 · Campanhas do Bem",
           font=fonte(30, True), fill=TEXTO)
    for i, rotulo in enumerate(["Meta", "Contas", "Transparência"]):
        x = 780 + i * 128
        d.rounded_rectangle([x, 30, x + 116, 74], 22,
                            fill=LIMA if i == 0 else CARTAO)
        d.text((x + 58, 52), rotulo, font=fonte(15, i == 0),
               fill=(26, 46, 5) if i == 0 else SUAVE, anchor="mm")
    d.rounded_rectangle([48, 104, 1152, 356], 28, fill=CARTAO)
    d.text((84, 130), "BIBLIOTECA DO BAIRRO · META DE R$ 10.000",
           font=fonte(19), fill=SUAVE)
    valor = round(4750 * progresso)
    texto = f"R$ {valor:,}".replace(",", ".")
    d.text((84, 162), texto, font=fonte(104, True), fill=LIMA)
    d.text((84 + d.textlength(texto, font=fonte(104, True)) + 24, 228),
           f"{round(48 * progresso)}%", font=fonte(44, True), fill=SUAVE)
    d.rounded_rectangle([84, 300, 1116, 326], 13, fill=(52, 70, 30))
    d.rounded_rectangle([84, 300, 84 + 1032 * 0.475 * progresso, 326], 13,
                        fill=LIMA)
    numeros = [("DOAÇÕES", "8"), ("SALDO REGISTRADO", "R$ 600"),
               ("TRANSPARÊNCIA", "83%")]
    for i, (rotulo, numero) in enumerate(numeros):
        x = 48 + i * 376
        d.rounded_rectangle([x, 384, x + 356, 516], 26, fill=CARTAO)
        d.text((x + 28, 406), rotulo, font=fonte(17), fill=SUAVE)
        d.text((x + 28, 434), numero, font=fonte(52, True), fill=TEXTO)
    d.rounded_rectangle([48, 544, 1152, 716], 26, fill=CARTAO)
    for i, (categoria, valor_txt, frac) in enumerate(CONTAS):
        y = 566 + i * 50
        d.text((84, y), categoria, font=fonte(20), fill=TEXTO)
        d.rounded_rectangle([280, y + 2, 820, y + 28], 9, fill=(52, 70, 30))
        d.rounded_rectangle([280, y + 2, 280 + 540 * frac * progresso, y + 28],
                            9, fill=LIMA if i == 0 else LIMA2)
        d.text((844, y), valor_txt, font=fonte(20, True), fill=LIMA)
    return img


cena(1.0).save(os.path.join(RAIZ, "print.png"))
quadros = [cena(p / 11) for p in range(12)]
quadros[0].save(os.path.join(RAIZ, "demo.gif"), save_all=True,
                append_images=quadros[1:], duration=140, loop=0)
print("print.png e demo.gif gerados")
