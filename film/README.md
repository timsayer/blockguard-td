# The Last Bell

Original short for Blockguard TD. The film is [bell.mp4](bell.mp4?v=23), 128 seconds of H.264 video with an AAC mix, 960 × 432 at 24 frames per second. The game loads it on demand. It adds subtitles, playback controls and a choice after the film. If playback fails, the previous illustrated opening remains available.

## Making the pictures

[river.cpp](river.cpp) builds the characters and scenery from geometry. It renders a sequence of RGB frames using a CPU depth buffer. The bridge, lantern, crown, eyes, ice and camera move on a shared timeline. Frame numbers run from 0 to 3071. No footage or models from other games are used.

[crew.h](crew.h) builds the six heroes in the starter outfits drawn by [figure()](../sprites.js). The head, hands and equipment have separate pivots so Ember can speak through the fox muzzle and Frost can turn the ice staff towards the crossing. The earlier scenes use a separate set of models for Orin, Nell and the travellers.

![The crew on the dock](crew.jpg)

From left to right, Venom, Volt, Ember, Frost, Boom and Ranger. Check the two close-ups at 0:07 and 1:43, the bridge spell at 1:45 and the full crew at 2:00 after changing a model. Keep the bottom of the frame clear for captions.

## Making the sound

The voices are synthetic. [speech.py](speech.py) uses stock voices from [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) via [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx). Model weights and voice packs are build inputs only. They are not shipped to players. The music and effects are synthesised by [score.py](score.py). The same bell sounds once at the broken bridge and twice when the three travellers are safe. Four British voices perform the opening. Orin, the reflection and the Shadow King share a performer. The mix uses loudness matching and dips the music under dialogue. Speech amplitude drives the animated mouths through the generated visemes.h file.

- [cues.json](cues.json) holds the dialogue and seconds from the start of the film. Keep the cues in opening.js in sync.
- [dialogue.py](dialogue.py) extracts text for the in-game chapters and story scenes. Run it against the local game to refresh [dialogue.json](dialogue.json) after a script edit. To rebuild just the opening and its concluding choice, run speech.py with --opening.
- The audio directory contains individual tracks for the two mute options and dialogue banks for other scenes. The generated voices.js indexes clips by speaker and line. No online voice account is required.

## Rebuild from the game root

Use a Linux shell, C++17, FFmpeg with x264 and libmp3lame, Python 3 with NumPy, SciPy, kokoro-onnx, onnxruntime and Playwright with Chromium, and an eSpeak NG installation. Set KOKORO_DIR to a folder containing the [v1.0 files](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) named kokoro-v1.0.int8.onnx and voices-v1.0.bin. The example encodes the film in a single pass. To keep the release within 12 MB, render four chunks of 768 frames at 1120 × 504, join them and use a two-pass x264 encode at 641 kbit/s with 92 kbit/s AAC for the final movie. Each shot stays on the same 24 fps timeline.

```sh
set -eo pipefail
mkdir -p audio
python film/dialogue.py
python film/speech.py
python film/score.py
ffmpeg -y -i /tmp/score22.wav -b:a 64k audio/bells.mp3
g++ -O3 -std=c++17 -march=native -ffast-math -Wno-narrowing film/river.cpp -o /tmp/river22
/tmp/river22 0 3072 | ffmpeg -y -f rawvideo -r 24 -pix_fmt rgb24 -video_size 1280x576 -i - -i /tmp/mix22.wav -vf scale=960:432:flags=lanczos -c:v libx264 -crf 24 -maxrate 1250k -bufsize 1800k -preset slow -pix_fmt yuv420p -g 48 -c:a aac -b:a 96k -movflags +faststart film/bell.mp4
ffmpeg -y -ss 120 -i film/bell.mp4 -frames:v 1 -q:v 2 film/crew.jpg
python tests/village.py
python tests/chronicles.py
```

