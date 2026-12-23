"""Generate the game's speech locally. No model or network API ships with the game."""
import argparse
import json
import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
import zlib

os.environ.setdefault("HF_HOME", str(Path("test-results/tts/hfcache").resolve()))
import numpy as np

args = argparse.ArgumentParser()
args.add_argument("--all", action="store_true", help="Replace existing recordings too")
args.add_argument("--lang", choices=["cs", "en"])
args.add_argument("--line", help="Rerender a single exact manifest entry")
args.add_argument("--seed", type=int, default=0, help="Change the take")
options = args.parse_args()
def english_renderer():
    from supertonic import TTS
    tts = TTS(model="supertonic-3", auto_download=True, intra_op_num_threads=4)
    style = tts.get_voice_style(voice_name="F4")
    def synthesize(text):
        samples, _ = tts.synthesize(text, voice_style=style, lang="en", speed=.87, total_steps=12)
        return samples.flatten()
    return tts.sample_rate, synthesize

def czech_renderer():
    from piper_tts import PiperVoice, SynthesisConfig
    from piper_tts.download_voices import download_voice
    directory = Path("test-results/tts/piper")
    directory.mkdir(parents=True, exist_ok=True)
    name = "cs_CZ-jirka-medium"
    model = directory / (name + ".onnx")
    if not model.exists() or not model.with_suffix(".onnx.json").exists():
        name = download_voice(name, directory)
        model = directory / (name + ".onnx")
    voice = PiperVoice.load(model)
    config = SynthesisConfig(length_scale=.86, noise_scale=.4, noise_w_scale=.5, sentence_silence=.15)
    def synthesize(text):
        return np.concatenate([chunk.audio_float_array for chunk in voice.synthesize(text, config)])
    return voice.config.sample_rate, synthesize

def render(text, lang, rate, synthesize):
    np.random.seed((zlib.crc32(text.encode())+options.seed) % 2**32)
    if lang == "en" and not text.endswith((".", "?")):
        text = text[0].upper() + text[1:] + "."
    text = text.replace("„", '"').replace("“", '"')
    pieces = []
    for part in text.replace(". Then,", ".\nThen,").splitlines():
        y = synthesize(part)
        if not np.isfinite(y).all() or np.max(np.abs(y)) < .01:
            raise ValueError(f"Bad recording for {text}")
        active = np.flatnonzero(np.abs(y) > .001)
        y = y[max(0, active[0]-int(.05*rate)):active[-1]+int((.04 if lang == "cs" else .08)*rate)]
        if len(y) < .2 * rate:
            raise ValueError(f"Short recording for {text}")
        if pieces:
            pieces.append(np.zeros(int(.25*rate)))
        pieces.append(y)
    audio = np.concatenate(pieces)
    gain = min(.90 / np.max(np.abs(audio)), .095 / np.sqrt(np.mean(audio**2)))
    padding = (.025, .04) if lang == "cs" else (.07, .12)
    return np.pad(audio*gain, tuple(int(p*rate) for p in padding)).astype("<f4")

for lang, renderer, file in [("en",english_renderer,"src/voice.json"), ("cs",czech_renderer,"src/voice-cs.json")]:
    if options.lang and lang != options.lang:
        continue
    lines = json.loads(Path(file).read_text())
    rate, synthesize = renderer()
    for i, (text, name) in enumerate(lines.items(), 1):
        output = Path("public") / name
        if options.line and options.line != text:
            continue
        if not (options.all or options.line) and output.exists():
            continue
        output.parent.mkdir(exist_ok=True, parents=True)
        wave = render(text, lang, rate, synthesize)
        with TemporaryDirectory(dir=output.parent) as temp:
            path = Path(temp) / "recording.mp3"
            subprocess.run(["ffmpeg","-v","error","-f","f32le","-ar",str(rate),"-ac","1","-i","pipe:0",
                            "-c:a","libmp3lame","-b:a","96k",str(path)], input=wave.tobytes(), check=True)
            path.replace(output)
        print(f"{lang} {i}/{len(lines)} {len(wave)/rate:.2f} {text}", flush=True)
