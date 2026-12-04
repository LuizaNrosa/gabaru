#!/usr/bin/env python3
"""Contraste WCAG dos pares de cores reais do Gabaru."""

def lum(hexcor):
    h = hexcor.lstrip('#')
    r, g, b = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    def f(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = f(r), f(g), f(b)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def razao(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)

pares = [
    ("Texto principal tinta #1c1e1b sobre papel #f6f2e9", '1c1e1b', 'f6f2e9', 4.5),
    ("N5 #4c463d sobre papel", '4c463d', 'f6f2e9', 4.5),
    ("N4 #6f675a sobre papel", '6f675a', 'f6f2e9', 4.5),
    ("Borda de controle #8a7d66 sobre papel", '8a7d66', 'f6f2e9', 3.0),
    ("Borda de controle #8a7d66 sobre papel elevado", '8a7d66', 'efe9db', 3.0),
    ("Borda de controle #8a7d66 sobre branco", '8a7d66', 'ffffff', 3.0),
    ("Borda de controle #8a7d66 sobre papel v2", '8a7d66', 'f7f3ea', 3.0),
    ("Acento-texto #b0430f sobre papel", 'b0430f', 'f6f2e9', 4.5),
    ("Stamp #b1251b sobre papel (texto grande)", 'b1251b', 'f6f2e9', 3.0),
    ("Stamp-ink #8a211a sobre papel (foco)", '8a211a', 'f6f2e9', 3.0),
    ("Branco #fff sobre stamp #b1251b (botão primário)", 'ffffff', 'b1251b', 4.5),
    ("Papel #f6f2e9 sobre stamp #b1251b (texto do botão)", 'f6f2e9', 'b1251b', 4.5),
    ("Papel sobre forest #2e3f38 (faixa do anúncio)", 'f6f2e9', '2e3f38', 4.5),
    ("Texto suave #ddd6c6 sobre ink #1c1e1b (seção escura)", 'ddd6c6', '1c1e1b', 4.5),
    ("#eda87c sobre ink #1c1e1b (números da seção prática)", 'eda87c', '1c1e1b', 4.5),
    ("#e6dfd4 sobre forest (home-next)", 'e6dfd4', '2e3f38', 4.5),
    ("Tinta discreta #6b6b66 sobre papel v2 #f7f3ea", '6b6b66', 'f7f3ea', 4.5),
    ("Erro #92453e sobre papel v2", '92453e', 'f7f3ea', 4.5),
    ("Sucesso #2f6b45 sobre papel v2", '2f6b45', 'f7f3ea', 4.5),
    ("Foco anil #3b3fb6 sobre papel v2", '3b3fb6', 'f7f3ea', 3.0),
    ("Tinta #1c1e1b sobre acerto #f2cdb4", '1c1e1b', 'f2cdb4', 4.5),
    ("Tinta sobre ochre #be965e (botão light)", '1c1e1b', 'be965e', 4.5),
    ("Branco sobre gold-text #b0430f (CtaCadastro)", 'ffffff', 'b0430f', 4.5),
    ("Branco sobre hover #a63f14", 'ffffff', 'a63f14', 4.5),
    ("Branco sobre ink (Conferir respostas)", 'ffffff', '1c1e1b', 4.5),
    ("Paper sobre forest selecionado (radio ativo)", 'f6f2e9', '2e3f38', 4.5),
]
print('PAR'.ljust(62), '   RAZÃO   MÍN  RESULTADO')
falhas = 0
for nome, f, b, minimo in pares:
    r = razao(f, b)
    if r >= minimo:
        ok = "PASSA"
    elif r >= minimo * 0.95:
        ok = "LIMITE"
    else:
        ok = "FALHA"
        falhas += 1
    print(f'{nome:<62} {r:>7.2f}:1  {minimo:4.1f}  {ok}')
print(f'\nFALHAS REAIS: {falhas}/{len(pares)}')
