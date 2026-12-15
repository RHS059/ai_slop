# Kokoro v1.0 speech

Use stock voices from the official [Kokoro-82M v1.0 project](https://huggingface.co/hexgrad/Kokoro-82M). Source dialogue and the resulting WAV stay outside Git. The Python package version and model version are separate: `kokoro==0.9.4` runs the v1.0 weights.

## Local run

Use Python 3.12, FFmpeg, CPU PyTorch, and these tested Python requirements:

```sh
python -m pip install --index-url https://download.pytorch.org/whl/cpu torch
python -m pip install 'kokoro==0.9.4' 'misaki[en]==0.9.4' 'transformers<6' numpy
```

Download `config.json`, `kokoro-v1_0.pth`, and the required `voices/*.pt` from the official model repo. The English front end may install a spaCy language model on its first run. Use a local timeline with frame-range captions and a JSON list of private dialogue groups with `cue_frames: [start,end]` and `actors: [subject-id]`. See the stock voice map in the script.

```sh
python generate_kokoro.py edit.json groups.json model/ build/voice
python map_visemes.py edit.json build/voice/phonemes.json edit-speech.json --audio voices.wav
```

Put the mix next to the edit before rendering. `phonemes.json` uses absolute frame positions, calculated from Kokoro's model-predicted symbol durations after retiming, not from independent forced alignment. Keep pause ranges and report any line that will not fit without making the delivery unintelligible. The mapper blends named morph targets, including a full M/B/P seal, F/V contact, and separate tongue, spread-vowel and round-vowel shapes. Rest is the undeformed basis. A model declaring the new speech controls needs the `speech_rig` pivot and `V_*` shape targets named in `timeline.js`.

The hosted viewer accepts local WAV files via **Add audio**. That uses a local Blob URL; it does not publish the audio file, and hosted MP4 export remains silent. Use the local viewer/exporter for a sound-on MP4.
