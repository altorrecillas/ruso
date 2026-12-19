"""Elige las mejores grabaciones de los pares mínimos de «Oído fino» (быть / бить, шит / щит…).

En un par mínimo lo único que importa es que la diferencia se oiga. Para cada pareja se graban las dos palabras con las cinco
voces de Vosk-TTS, varias tomas de cada una (el sintetizador no repite dos veces la misma entonación), y un reconocedor de voz
mide toma a toma cuánto más probable le parece una palabra que la otra («elección forzada»). Se quedan las tres voces en las
que la diferencia es mayor. Como se comparan las dos grabaciones entre sí, no influye que el reconocedor prefiera de entrada
la palabra más corriente.

Lo elegido se guarda en assets/audio/ y se apunta en tools/pair_cast.json (clave → [voz, ritmo]), que make_audio.py respeta:
no vuelve a grabar esos clips mientras no cambie su texto. Los pares de acento (за́мок / замо́к) no se tocan: se escriben igual
y el reconocedor no puede distinguirlos.

uso:  python3 tools/pick_pairs.py <carpeta con los modelos> [parejas o contrastes: mp_sh_0, sh, soft…] [--takes=3] [--min=5]
        sin nombres revisa todas las parejas y solo vuelve a grabar aquellas en las que alguna voz queda por debajo de --min
necesita: lo mismo que make_audio.py y, además, faster-whisper
"""
import json, math, os, shutil, subprocess, sys, tempfile

import numpy as np

import make_audio as M

REPORT = os.path.join(M.GAME, 'tools', 'pair_report.json')
SPEAKERS = [0, 1, 2, 3, 4]


class Judge:
    """el reconocedor de voz, usado para comparar dos palabras candidatas sobre una misma grabación"""

    def __init__(self):
        from faster_whisper import WhisperModel
        from faster_whisper.tokenizer import Tokenizer
        self.asr = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=os.cpu_count() or 2)
        self.tok = Tokenizer(self.asr.hf_tokenizer, self.asr.model.is_multilingual, task='transcribe', language='ru')

    def encode(self, mp3):
        from faster_whisper.audio import pad_or_trim
        pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-f', 's16le', '-ar', '16000', '-ac', '1', '-'],
                             check=True, capture_output=True).stdout
        f = self.asr.feature_extractor(np.frombuffer(pcm, dtype='<i2').astype(np.float32) / 32768)
        return self.asr.encode(pad_or_trim(f)), f.shape[-1]

    def logp(self, enc, word):
        """lo probable que es que la grabación diga esa palabra y nada más (la mejor de sus formas escritas). Se puntúa
        con su punto final: si no, entre «кон» y «конь» la corta saldría ganando solo por tener una letra menos"""
        e, n = enc
        best = -1e9
        for form in (' ' + word + '.', ' ' + word.capitalize() + '.'):
            t = self.tok.encode(form)
            r = self.asr.model.align(e, self.tok.sot_sequence, [t], n)[0]
            best = max(best, sum(math.log(max(p, 1e-9)) for p in r.text_token_probs[:len(t)]))
        return best

    def prefers(self, mp3, a, b):
        """preferencia por la palabra a frente a la b en esa grabación (positivo: suena a «a»)"""
        enc = self.encode(mp3)
        return self.logp(enc, a) - self.logp(enc, b)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        sys.exit(__doc__)
    folder, names = args[0], args[1:]
    opt = lambda k, d: next((float(a.split('=')[1]) for a in sys.argv if a.startswith(f'--{k}=')), d)
    takes, floor = int(opt('takes', 3)), opt('min', 5)
    items = {it['key']: it for it in json.load(open(M.LIST, encoding='utf-8')) if it['kind'] == 'pair'}
    bare = lambda key: items[key]['text'].replace(M.ACUTE, '')
    groups = sorted({k[:-3] for k in items if k[-3] == 'a'})                      # mp_<contraste>_<n>
    groups = [g for g in groups if bare(g + 'a_0') != bare(g + 'b_0')]              # fuera los pares de acento
    if names:
        groups = [g for g in groups if g in names or g.split('_')[1] in names]
    man = json.load(open(M.MANIFEST, encoding='utf-8')) if os.path.exists(M.MANIFEST) else {}
    cast = json.load(open(M.CAST, encoding='utf-8')) if os.path.exists(M.CAST) else {}
    report = json.load(open(REPORT, encoding='utf-8')) if os.path.exists(REPORT) else {}
    judge, pace = Judge(), M.PACE['pair']
    voices = {}
    for g in groups:
        wa, wb = bare(g + 'a_0'), bare(g + 'b_0')
        now = []
        for v in range(3):   # cómo están las tres grabaciones actuales
            fa, fb = (os.path.join(M.OUT, f'{g}{side}_{v}.mp3') for side in 'ab')
            now.append(judge.prefers(fa, wa, wb) - judge.prefers(fb, wa, wb) if os.path.exists(fa) and os.path.exists(fb) else -99)
        if not names and min(now) >= floor:
            report[g] = {'a': wa, 'b': wb, 'diferencia': [round(x, 1) for x in now]}
            print(f'{g:12s} {wa} / {wb}: bien como está ({", ".join(f"{x:.1f}" for x in now)})', flush=True)
            continue
        with tempfile.TemporaryDirectory() as tmp:
            best = []   # por voz: (diferencia, voz, toma de «a», toma de «b»)
            for sp in SPEAKERS:
                if sp not in voices:
                    voices[sp] = M.Vosk(folder, str(sp))
                top = {'a': (-1e9, None), 'b': (-1e9, None)}
                for side in 'ab':
                    for t in range(takes):
                        dst = os.path.join(tmp, f'{sp}{side}{t}.mp3')
                        audio, sr = voices[sp].say(items[f'{g}{side}_0']['text'], pace, True)
                        M.write_mp3(audio, sr, dst)
                        s = judge.prefers(dst, wa, wb) * (1 if side == 'a' else -1)   # cuánto suena a su propia palabra
                        if s > top[side][0]:
                            top[side] = (s, dst)
                best.append((top['a'][0] + top['b'][0], sp, top['a'][1], top['b'][1]))
            best.sort(reverse=True)
            if sum(d for d, *_ in best[:3]) <= sum(now):
                report[g] = {'a': wa, 'b': wb, 'diferencia': [round(x, 1) for x in now]}
                print(f'{g:12s} {wa} / {wb}: las tomas nuevas no mejoran ({", ".join(f"{x:.1f}" for x in now)})', flush=True)
                continue
            for v, (d, sp, fa, fb) in enumerate(best[:3]):
                for side, src in (('a', fa), ('b', fb)):
                    key = f'{g}{side}_{v}'
                    shutil.copyfile(src, os.path.join(M.OUT, key + '.mp3'))
                    cast[key] = [sp, pace]
                    man[key] = M.signature('vosk', str(sp), pace, items[key]['text'])
            report[g] = {'a': wa, 'b': wb, 'diferencia': [round(d, 1) for d, *_ in best[:3]], 'voces': [sp for _, sp, *_ in best[:3]]}
            print(f'{g:12s} {wa} / {wb}: de {", ".join(f"{x:.1f}" for x in now)} a ' +
                  ', '.join(f'{d:.1f} (voz {sp})' for d, sp, *_ in best[:3]), flush=True)
        for path, data in ((M.CAST, cast), (M.MANIFEST, man), (REPORT, report)):
            json.dump(data, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
    json.dump(report, open(REPORT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
    weak = {g: r for g, r in report.items() if min(r['diferencia']) < floor}
    print(f'{len(report)} parejas revisadas; {len(weak)} siguen flojas en alguna voz:',
          ', '.join(f"{r['a']}/{r['b']} ({min(r['diferencia']):.1f})" for r in weak.values()) or 'ninguna')


if __name__ == '__main__':
    main()
