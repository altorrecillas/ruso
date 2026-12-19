"""Coteja los acentos marcados en el curso con el diccionario del sintetizador (dos millones de formas rusas con su acento).

Avisa de tres cosas en todo lo que tiene audio (tools/speech.json):
  - palabras cuyo acento marcado no coincide con ninguna de las variantes del diccionario,
  - palabras de dos o más sílabas sin acento marcado,
  - palabras que el diccionario no conoce.
No todo aviso es un error: el diccionario también se equivoca (nombres propios, alguna forma verbal). Los avisos que ya se
revisaron y son correctos están en SABIDAS; si sale algo nuevo, hay que mirarlo.

uso:  node tools/export_speech.mjs && python3 tools/check_stress.py <carpeta con los modelos>
"""
import json, os, re, sys

GAME = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
V = 'аеёиоуыэюя'
A = '\u0301'
# revisadas a mano: el curso las acentúa bien y el diccionario no las trae así
SABIDAS = {'дону́', 'ма́лага', 'па́бло', 'пересла́вль', 'вызыва́ем', 'йо́гурт'}


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    alts = {}
    for line in open(os.path.join(sys.argv[1], 'vosk-model-tts-ru-0.9-multi', 'dictionary'), encoding='utf-8'):
        w, _, pron = line.split(maxsplit=2)
        v = [p for p in pron.split() if p[-1] in '01']
        alts.setdefault(w, set()).add(frozenset(k for k, p in enumerate(v) if p[-1] == '1'))
    mism, nomark, unknown = {}, {}, {}
    for it in json.load(open(os.path.join(GAME, 'tools', 'speech.json'), encoding='utf-8')):
        for tok in re.findall(r'[а-яёА-ЯЁ\u0301-]*[а-яёА-ЯЁ][а-яёА-ЯЁ\u0301-]*', it['text']):
            for part in tok.split('-'):
                low = part.lower()
                bare = low.replace(A, '')
                if sum(c in V for c in bare) < 2 or low in SABIDAS:
                    continue
                if A in low:
                    k = sum(c in V for c in low[:low.index(A)]) - 1
                elif 'ё' in low:
                    k = sum(c in V for c in low[:low.index('ё')])
                else:
                    nomark.setdefault(bare, it['text'])
                    continue
                if bare not in alts:
                    unknown.setdefault(part, it['text'])
                elif not any(k in s for s in alts[bare]):
                    mism.setdefault(part, (alts[bare], it['text']))

    def show(bare, variants):
        out = []
        for s in sorted(variants, key=sorted):
            w, n = '', 0
            for c in bare:
                w += c
                if c in V:
                    w += A if n in s else ''
                    n += 1
            out.append(w)
        return ' / '.join(out)

    for w, (variants, ex) in sorted(mism.items()):
        print(f'  acento distinto:  {w:20s} el diccionario dice {show(w.lower().replace(A, ""), variants):24s} en «{ex[:60]}»')
    for w, ex in sorted(nomark.items()):
        print(f'  sin acento:       {w:20s} en «{ex[:60]}»')
    for w, ex in sorted(unknown.items()):
        print(f'  no la conoce:     {w:20s} en «{ex[:60]}»')
    n = len(mism) + len(nomark) + len(unknown)
    print('Todo bien: los acentos coinciden con el diccionario.' if not n else f'{n} avisos por revisar.')
    sys.exit(1 if n else 0)


if __name__ == '__main__':
    main()
