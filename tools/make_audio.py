"""Genera las voces rusas del juego (assets/audio/<clave>.mp3) con sintetizadores neuronales que funcionan sin internet.

Qué se dice lo saca de tools/speech.json, que se crea desde los datos del juego con:   node tools/export_speech.mjs
Cada clip trae su texto con el acento marcado, y el acento se le pasa al sintetizador: lo que se oye coincide con lo que se lee
(за́мок / замо́к). Solo regenera los clips nuevos o cambiados (tools/audio_manifest.json guarda con qué se hizo cada fichero).

Los pares mínimos de «Oído fino» pueden tener voz propia: tools/pick_pairs.py elige para cada pareja las voces que mejor
marcan la diferencia y lo apunta en tools/pair_cast.json, que aquí se respeta.

Voces (ver REPARTO): cada clip pide un papel (m = voz principal, f = voz de mujer de los diálogos, p0-p2 = las voces de
«Oído fino») y cada papel se reparte a un motor y una voz. Motores que sabe usar:
  vosk    Vosk-TTS (Apache 2.0). Modelo vosk-model-tts-ru-0.9-multi de https://alphacephei.com/vosk/models  (pip install vosk-tts)
  piper   Piper (MIT). Voces .onnx de https://huggingface.co/rhasspy/piper-voices (ru/ru_RU/<voz>/medium)  (pip install piper-tts)
  silero  Silero TTS v5 (CC BY-NC-SA: solo para uso no comercial)  (pip install silero torch)

uso:  python3 tools/make_audio.py <carpeta con los modelos> [--force] [--check] [--only=m,f,p0…] [claves...]
        --check   después de generar, un reconocedor de voz (faster-whisper) transcribe cada clip nuevo y avisa de los que no
                  dicen lo que deberían (se apuntan en tools/audio_check.json)
        --verify  no genera nada: comprueba igual los clips que ya hay. Se puede acotar con --kinds=pair,line,phrase,word
                  (clases de clip), con --only=… (papeles) y con --sample=200 (una muestra al azar)
necesita: ffmpeg con libmp3lame y el motor de cada voz del reparto
"""
import hashlib, json, os, re, subprocess, sys, tempfile, wave

import numpy as np

GAME = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
OUT = os.path.join(GAME, 'assets', 'audio')
LIST = os.path.join(GAME, 'tools', 'speech.json')
MANIFEST = os.path.join(GAME, 'tools', 'audio_manifest.json')
CHECK = os.path.join(GAME, 'tools', 'audio_check.json')
CAST = os.path.join(GAME, 'tools', 'pair_cast.json')

# papel → (motor, voz). Cambiar una voz aquí y volver a ejecutar regenera solo los clips de ese papel.
# Elegidas midiendo 14 voces con las mismas frases (ver README, «Las voces»): las de Vosk-TTS son las que mejor se
# entienden y las de entonación más viva, y su licencia (Apache 2.0) permite publicar los audios.
REPARTO = {
    'm': ('vosk', '3'),    # male_0: la voz principal
    'f': ('vosk', '2'),    # female_2: la otra persona de los diálogos
    'p0': ('vosk', '3'),
    'p1': ('vosk', '2'),
    'p2': ('vosk', '1'),   # female_1: tercera voz de «Oído fino»
}
# ritmo según lo que se dice (1 = el normal de la voz; menos = más despacio): las letras y sílabas, claras y lentas
PACE = {'letter': 0.84, 'syllable': 0.80, 'word': 0.88, 'pair': 0.86, 'phrase': 0.95, 'line': 1.0}
RATE = 24000
FILTER = ('silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.02,areverse,'
          'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,'
          'highpass=f=60,afade=t=in:d=0.008,adelay=25,apad=pad_dur=0.12,loudnorm=I=-17:TP=-1.5:LRA=11')
VOWELS = 'аеёиоуыэюяАЕЁИОУЫЭЮЯ'
NUMERAL = re.compile(r'^(ноль|один|одна|одно|одну|два|две|три|четыре|пять|шесть|семь|восемь|девять|десять|сорок|девяносто|сто|двести|триста|четыреста|'
                     r'\w+надцать|\w+дцать|\w+десят|\w+сот|тысяч\w*|полтор\w+)$')
ACUTE = '\u0301'


def plus(text):
    """за́мок → з+амок: el acento, como lo piden Vosk y Silero («+» delante de la vocal tónica)"""
    out = []
    for ch in text:
        if ch == ACUTE:
            if out and out[-1] in VOWELS:
                out.insert(len(out) - 1, '+')
        else:
            out.append(ch)
    return ''.join(out)


def sentence(text):
    """una palabra suelta se dice con punto final: así la voz baja el tono en vez de dejarla en el aire"""
    return text if re.search(r'[.!?…]$', text) else text + '.'


class Piper:
    def __init__(self, folder, name):
        from piper import PiperVoice
        self.v = PiperVoice.load(os.path.join(folder, f'ru_RU-{name}-medium.onnx'))

    def say(self, text, pace):
        from piper import SynthesisConfig
        chunks = list(self.v.synthesize(sentence(text), syn_config=SynthesisConfig(length_scale=1.06 / pace, noise_scale=0.6, noise_w_scale=0.8)))
        return np.concatenate([c.audio_float_array for c in chunks]), chunks[0].sample_rate


class Vosk:
    """Vosk-TTS con varias voces. El acento marcado en el texto manda: de las pronunciaciones del diccionario del modelo se
    elige la que lleva el acento en esa vocal (así за́мок y замо́к suenan distinto y что sigue sonando «што»); si la palabra
    no está, se convierte por reglas con el acento dado."""
    synth = None
    alts = {}
    missing = set()

    def __init__(self, folder, name):
        from vosk_tts import Model, Synth
        if Vosk.synth is None:
            path = os.path.join(folder, 'vosk-model-tts-ru-0.9-multi')
            Vosk.synth = Synth(Model(model_path=path))
            for line in open(os.path.join(path, 'dictionary'), encoding='utf-8'):
                w, prob, pron = line.split(maxsplit=2)
                Vosk.alts.setdefault(w, []).append((float(prob), pron.strip()))
            for prons in Vosk.alts.values():   # la más habitual, primero
                prons.sort(key=lambda x: -x[0])
        self.sid = int(name)

    @staticmethod
    def stressed(pron):
        """en qué vocales (primera, segunda…) lleva acento una pronunciación del diccionario"""
        v = [p for p in pron.split() if p[-1] in '01']
        return {k for k, p in enumerate(v) if p[-1] == '1'}

    def word(self, w, alone):
        """una palabra con su «+» → cómo dársela al modelo"""
        low = w.lower()
        bare = low.replace('+', '')
        nv = sum(c in VOWELS for c in bare)
        if '+' not in low:
            if 'ё' in low:
                low = low.replace('ё', '+ё', 1)
            elif nv == 1 and (alone or bare not in Vosk.alts):
                low = re.sub(f'([{VOWELS}])', r'+\1', low, count=1)
            else:
                if nv > 1 and bare not in Vosk.alts:
                    Vosk.missing.add(bare)
                return w
        k = sum(c in VOWELS for c in low[:low.index('+')])
        for _, pron in Vosk.alts.get(bare, []):
            if k in self.stressed(pron):
                Vosk.synth.model.dic[low] = pron
                break
        return low

    def say(self, text, pace, alone=False):
        t = plus(sentence(text)).replace('«', '"').replace('»', '"').replace('…', '...').replace('–', '-')
        t = re.sub(r'[+а-яёА-ЯЁ-]*[а-яёА-ЯЁ][+а-яёА-ЯЁ-]*', lambda m: self.word(m.group(0), alone), t)
        a = Vosk.synth.synth_audio(t, speaker_id=self.sid, speech_rate=pace)
        return a.astype(np.float32) / 32767, 22050


class Silero:
    model = None

    def __init__(self, folder, name):
        if Silero.model is None:
            import torch
            torch.set_num_threads(max(1, (os.cpu_count() or 2)))
            from silero import silero_tts
            Silero.model, _ = silero_tts(language='ru', speaker='v5_ru')
        self.sp = name

    def say(self, text, pace):
        t = plus(sentence(text))
        rate = 'x-slow' if pace < 0.82 else 'slow' if pace < 0.93 else 'medium'
        ssml = f'<speak><prosody rate="{rate}">{t}</prosody></speak>'
        return Silero.model.apply_tts(ssml_text=ssml, speaker=self.sp, sample_rate=48000).numpy(), 48000


ENGINES = {'piper': Piper, 'vosk': Vosk, 'silero': Silero}


def write_mp3(audio, sr, dst):
    """recorta silencios, iguala el volumen y guarda el clip en mp3"""
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, 'v.wav')
        with wave.open(wav, 'wb') as wf:
            wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(sr)
            wf.writeframes((np.clip(audio, -1, 1) * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', FILTER, '-ar', str(RATE), '-ac', '1',
                        '-c:a', 'libmp3lame', '-q:a', '4', dst], check=True)


def signature(engine, name, pace, text):
    return hashlib.sha1(f'{engine}|{name}|{pace}|{RATE}|{FILTER}|{text}'.encode()).hexdigest()[:16]


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        sys.exit(__doc__)
    folder, only = args[0], set(args[1:])
    force, check = '--force' in sys.argv, '--check' in sys.argv
    roles = next((set(a.split('=')[1].split(',')) for a in sys.argv if a.startswith('--only=')), None)
    items = json.load(open(LIST, encoding='utf-8'))
    if '--verify' in sys.argv:   # solo comprobar los clips que ya hay: todos, o los de unas clases, o una muestra al azar
        kinds = next((set(a.split('=')[1].split(',')) for a in sys.argv if a.startswith('--kinds=')), None)
        n = next((int(a.split('=')[1]) for a in sys.argv if a.startswith('--sample=')), 0)
        pick = [it for it in items if (not only or it['key'] in only) and (not roles or it.get('voice', 'm') in roles) and (not kinds or it['kind'] in kinds)]
        if n and n < len(pick):
            import random
            pick = random.Random(7).sample(pick, n)
        return verify(pick)
    man = json.load(open(MANIFEST, encoding='utf-8')) if os.path.exists(MANIFEST) else {}
    cast = json.load(open(CAST, encoding='utf-8')) if os.path.exists(CAST) else {}
    os.makedirs(OUT, exist_ok=True)
    voices, made = {}, []
    for it in items:
        key, text, kind, role = it['key'], it['text'], it['kind'], it.get('voice', 'm')
        if (only and key not in only) or (roles and role not in roles):
            continue
        engine, name = REPARTO[role]
        pace = PACE.get(kind, 0.95)
        if key in cast:   # este clip tiene voz y ritmo propios, elegidos por tools/pick_pairs.py
            engine, name, pace = 'vosk', str(cast[key][0]), cast[key][1]
        sig = signature(engine, name, pace, text)
        dst = os.path.join(OUT, key + '.mp3')
        if not force and man.get(key) == sig and os.path.exists(dst):
            continue
        if (engine, name) not in voices:
            voices[(engine, name)] = ENGINES[engine](folder, name)
        alone = kind in ('letter', 'syllable', 'word', 'pair')
        v = voices[(engine, name)]
        audio, sr = v.say(text, pace, alone) if engine == 'vosk' else v.say(text, pace)
        write_mp3(audio, sr, dst)
        man[key] = sig
        made.append(it)
        if len(made) % 25 == 0:
            json.dump(man, open(MANIFEST, 'w', encoding='utf-8'), indent=0, sort_keys=True)
            print(f'{len(made):5d}  {key:26s} {text}', flush=True)
    # fuera los clips que ya no usa nadie
    keys = {it['key'] for it in items}
    if not only and not roles:
        for f in os.listdir(OUT):
            if f.endswith('.mp3') and f[:-4] not in keys:
                os.remove(os.path.join(OUT, f))
                man.pop(f[:-4], None)
    json.dump(man, open(MANIFEST, 'w', encoding='utf-8'), indent=0, sort_keys=True)
    print(f'{len(made)} clips nuevos; {len(keys)} en total en assets/audio/')
    if Vosk.missing:
        print('Palabras de varias sílabas sin acento marcado y que el modelo no conoce (revisar):', ', '.join(sorted(Vosk.missing)))
    if check and made:
        verify(made)


def verify(items):
    """un reconocedor de voz transcribe cada clip: si no entiende lo que debería decir, se apunta para revisarlo.
    Para ir rápido los oye encadenados, varios de una vez con un silencio entre ellos, y reparte lo que ha entendido por el
    momento en que suena; los que así no cuadran los vuelve a oír uno a uno antes de apuntarlos."""
    from faster_whisper import WhisperModel
    asr = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=os.cpu_count() or 2)
    norm = lambda t: re.sub(r'[^а-я ]', '', t.lower().replace(ACUTE, '').replace('ё', 'е').replace('-', ' ')).strip()
    SR, GAP = 16000, 0.9

    def lev(a, b):
        d = list(range(len(b) + 1))
        for i, x in enumerate(a, 1):
            p, d[0] = d[0], i
            for j, y in enumerate(b, 1):
                p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
        return d[-1]

    def pcm(key):
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(OUT, key + '.mp3'), '-f', 's16le', '-ar', str(SR), '-ac', '1', '-'],
                             check=True, capture_output=True).stdout
        return np.frombuffer(raw, dtype='<i2').astype(np.float32) / 32768

    def hear(audio, words=False):
        """lo que se oye: el texto o, con words, cada palabra con el momento en que suena"""
        segs, _ = asr.transcribe(audio, language='ru', beam_size=3, condition_on_previous_text=False, word_timestamps=words)
        if not words:
            return ' '.join(s.text for s in segs)
        return [(w.start, w.end, w.word) for s in segs for w in (s.words or [])]

    def wrong(text, heard):
        """None si lo oído coincide con el texto (con un margen de una letra de cada ocho); si no, lo que se oyó"""
        ref, hyp = norm(text), norm(heard)
        if re.search(r'\d', heard):   # el reconocedor escribe los números con cifras («100 рублей»): no se comparan
            ref = ' '.join(w for w in ref.split() if not NUMERAL.match(w))
        e = lev(ref.replace(' ', ''), hyp.replace(' ', ''))
        return hyp if e > max(1, len(ref) // 8) else None

    todo = [it for it in items if it['kind'] not in ('letter', 'syllable') and len(norm(it['text'])) >= 3]
    bad = json.load(open(CHECK, encoding='utf-8')) if os.path.exists(CHECK) else {}
    doubt, done, group, length = [], 0, [], 0.0

    def flush():
        nonlocal group, length, done
        if not group:
            return
        t, spans, parts = 0.0, [], []
        for it, a in group:
            spans.append((t, t + len(a) / SR))
            parts += [a, np.zeros(int(GAP * SR), dtype=np.float32)]
            t += len(a) / SR + GAP
        got = [''] * len(group)
        for start, end, text in hear(np.concatenate(parts), words=True):
            mid = (start + end) / 2
            k = min(range(len(spans)), key=lambda i: 0 if spans[i][0] <= mid <= spans[i][1] else min(abs(mid - spans[i][0]), abs(mid - spans[i][1])))
            got[k] += text
        for (it, a), heard in zip(group, got):
            if wrong(it['text'], heard) is None:
                bad.pop(it['key'], None)
            else:
                doubt.append((it, a))
        done += len(group)
        print(f'  comprobados {done}/{len(todo)}', flush=True)
        group, length = [], 0.0

    for it in todo:
        a = pcm(it['key'])
        if group and (len(group) >= 8 or length + len(a) / SR + GAP > 27):
            flush()
        group.append((it, a))
        length += len(a) / SR + GAP
    flush()
    for it, a in doubt:   # los dudosos, otra vez y por separado
        hyp = wrong(it['text'], hear(a))
        if hyp is None:
            bad.pop(it['key'], None)
        else:
            bad[it['key']] = {'texto': it['text'], 'oido': hyp, 'voz': it.get('voice', 'm')}
            print(f'  ? {it["key"]:26s} «{it["text"]}» → «{hyp}»', flush=True)
    json.dump(bad, open(CHECK, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)
    print(f'{len(todo)} clips comprobados ({len(doubt)} repasados uno a uno); {len(bad)} por revisar (tools/audio_check.json)')


if __name__ == '__main__':
    main()
