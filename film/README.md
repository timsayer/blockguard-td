# The Last Bell

Original short for Blockguard TD. The film is [bell.mp4](bell.mp4?v=26), 152 seconds of H.264 video with an AAC mix, 960 × 432 at 24 frames per second. The game loads it on demand. It adds subtitles, playback controls and a choice after the film. If playback fails, the previous illustrated opening remains available.

## Making the pictures

[river.cpp](river.cpp) builds the characters and scenery from geometry. It renders a sequence of RGB frames using a CPU depth buffer. The bridge, lantern, crown, eyes, ice and camera move on a shared timeline. Frame numbers run from 0 to 3647. No footage or models from other games are used.

[crew.h](crew.h) builds the six heroes in the starter outfits drawn by [figure()](../sprites.js). The head, hands and equipment have separate pivots so Ember can speak through the fox muzzle and Frost can turn the ice staff towards the crossing. The earlier scenes use a separate set of models for Orin, Nell and the travellers.

![The crew on the dock](crew.jpg)

From left to right, Venom, Volt, Ember, Frost, Boom and Ranger. Check the two close-ups at 0:07 and 2:04, the bridge spell at 2:06 and the full crew at 2:24 after changing a model. Keep the bottom of the frame clear for captions.

The audio clock `filmTime` runs continuously. Individual sequences use local times so that the guardians and the crew keep their original animation. [shield.h](shield.h) draws the same moonlit lattice around Emerald Bay and the island fortress. [crossing.h](crossing.h) hides Nell behind smoke until the ropes part. [whisper.h](whisper.h) animates the spirit, the hand at the glass and the transfer of power. Orin leaves the lantern on the floor.

The date cards in [years.ass](years.ass) are part of the video. [epochs.h](epochs.h) covers the intervening centuries and the battlements. [guardians.h](guardians.h) follows the map order and colours in cinema.js. The crystal impacts happen at the same times in score.py. [rally.h](rally.h) coordinates the crew on the dock.

![The eight guardians in map order](guardians.jpg)

## Making the sound

The voices are synthetic. [speech.py](speech.py) uses stock voices from [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) via [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx). Model weights and voice packs are build inputs only. They are not shipped to players. The music and effects are synthesised by [score.py](score.py). The same bell sounds once at the broken bridge and twice when the three travellers are safe. Five British voices perform the opening. Orin and the Shadow King share a performer. The Whisper has a separate voice. The mix uses loudness matching and dips the music under dialogue. Speech amplitude drives the animated mouths through the generated visemes.h file.

- [cues.json](cues.json) holds the dialogue and seconds from the start of the film. Keep the cues in opening.js in sync.
- [dialogue.py](dialogue.py) extracts text for the in-game chapters and story scenes. Run it against the local game to refresh [dialogue.json](dialogue.json) after a script edit. To rebuild just the opening and its concluding choice, run speech.py with --opening. Use --book7 for the film and the Shadow King’s Chronicles.
- The audio directory contains individual tracks for the two mute options and dialogue banks for other scenes. The generated voices.js indexes clips by speaker and line. No online voice account is required.

## Rebuild from the game root

Use a Linux shell, C++17, FFmpeg with x264 and libmp3lame, Python 3 with NumPy, SciPy, kokoro-onnx, onnxruntime and Playwright with Chromium, and an eSpeak NG installation. Set KOKORO_DIR to a folder containing the [v1.0 files](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) named kokoro-v1.0.int8.onnx and voices-v1.0.bin. Install the Liberation Serif and DejaVu Sans fonts and use FFmpeg with libass. The render script assembles four parts, adds both time cards, encodes the film in two passes and extracts the poster.

```sh
set -eo pipefail
mkdir -p audio
python film/speech.py --film-only
python film/score.py
bash film/render.sh
python tests/village.py
python tests/chronicles.py
```

The film-only build refreshes the voice track and mouth animation without rebuilding the dialogue banks for the rest of the game. After changing the timeline, update the timings in opening.js and the scene checks in tests/chronicles.py.
