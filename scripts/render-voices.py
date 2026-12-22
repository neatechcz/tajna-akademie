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
from supertonic import TTS

args = argparse.ArgumentParser()
args.add_argument("--all", action="store_true", help="Replace existing recordings too")
args.add_argument("--lang", choices=["cs", "en"])
args.add_argument("--line", help="Rerender a single exact manifest entry")
args.add_argument("--seed", type=int, default=0, help="Change the take")
options = args.parse_args()
tts = TTS(model="supertonic-3", auto_download=True, intra_op_num_threads=4)
rate = tts.sample_rate

def render(text, lang, style):
    np.random.seed((zlib.crc32(text.encode())+options.seed) % 2**32)
    if lang == "en" and not text.endswith((".", "?")):
        text = text[0].upper() + text[1:] + "."
    # The Czech low opening quotation mark isn't in the speech model's vocabulary.
    text = text.replace("„", '"').replace("“", '"')
    pieces = []
    for part in text.replace(". Then,", ".\nThen,").splitlines():
        samples, _ = tts.synthesize(part, voice_style=style, lang=lang,
                                    speed=.87 if lang == "en" else 1.01, total_steps=12)
        y = samples.flatten()
        if not np.isfinite(y).all() or np.max(np.abs(y)) < .01:
            raise ValueError(f"Bad recording for {text}")
        active = np.flatnonzero(np.abs(y) > .001)
        y = y[max(0, active[0]-int(.05*rate)):active[-1]+int(.08*rate)]
        if len(y) < .2 * rate:
            raise ValueError(f"Short recording for {text}")
        if pieces:
            pieces.append(np.zeros(int(.25*rate)))
        pieces.append(y)
    audio = np.concatenate(pieces)
    gain = min(.90 / np.max(np.abs(audio)), .095 / np.sqrt(np.mean(audio**2)))
    return np.pad(audio*gain, (int(.07*rate), int(.12*rate))).astype("<f4")

for lang, voice, file in [("en","F4","src/voice.json"), ("cs","F1","src/voice-cs.json")]:
    if options.lang and lang != options.lang:
        continue
    style = tts.get_voice_style(voice_name=voice)
    lines = json.loads(Path(file).read_text())
    for i, (text, name) in enumerate(lines.items(), 1):
        output = Path("public") / name
        if options.line and options.line != text:
            continue
        if not (options.all or options.line) and output.exists():
            continue
        output.parent.mkdir(exist_ok=True, parents=True)
        wave = render(text, lang, style)
        with TemporaryDirectory(dir=output.parent) as temp:
            path = Path(temp) / "recording.mp3"
            subprocess.run(["ffmpeg","-v","error","-f","f32le","-ar",str(rate),"-ac","1","-i","pipe:0",
                            "-c:a","libmp3lame","-b:a","96k",str(path)], input=wave.tobytes(), check=True)
            path.replace(output)
        print(f"{lang} {i}/{len(lines)} {len(wave)/rate:.2f} {text}", flush=True)
