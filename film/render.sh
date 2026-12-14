#!/usr/bin/env bash
# Run from the game root after speech.py --film-only and score.py.
# Parallel renders keep absolute 24 fps frame numbers for animation and speech.
set -euo pipefail
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
g++ -O3 -std=c++17 -march=native -ffast-math -Wno-narrowing film/river.cpp -o "$tmp/river"
pids=()
for n in 0 1 2 3; do
 (
  "$tmp/river" "$((n*828))" "$(((n+1)*828))" |
    ffmpeg -loglevel error -f rawvideo -r 24 -pix_fmt rgb24 -video_size 1280x576 -i - \
      -vf scale=1120:504:flags=lanczos -threads 2 -c:v libx264 -pix_fmt yuv420p -crf 19 -preset fast -g 48 -an "$tmp/part$n.mp4"
  echo "Rendered part $n"
 ) &
 pids+=("$!")
done
for pid in "${pids[@]}"; do wait "$pid"; done
printf "file 'part%s.mp4'\n" 0 1 2 3 > "$tmp/parts"
ffmpeg -loglevel error -f concat -safe 0 -i "$tmp/parts" -c copy "$tmp/all.mp4"
# Burn the time cards into the frames for mobile and standalone players.
for pass in 1 2; do
 opts=(-loglevel error -y -i "$tmp/all.mp4" -i /tmp/mix24.wav -map 0:v:0
       -vf "ass=film/years.ass,scale=960:432:flags=lanczos" -c:v libx264 -b:v 594k
       -threads 6 -preset slow -pix_fmt yuv420p -g 48 -pass "$pass" -passlogfile "$tmp/analysis")
 if [[ "$pass" == 1 ]]; then
  ffmpeg "${opts[@]}" -an -f null -
  echo 'Analysed'
 else
  ffmpeg "${opts[@]}" -map 1:a:0 -c:a aac -b:a 92k -movflags +faststart \
    -metadata title="Blockguard TD • The Last Bell" "$tmp/bell.mp4"
 fi
done
test "$(ffprobe -loglevel error -select_streams v -show_entries stream=nb_frames -of csv=p=0 "$tmp/bell.mp4")" = 3312
mv "$tmp/bell.mp4" film/bell.mp4
ffmpeg -loglevel error -y -ss 130.42 -i film/bell.mp4 -frames:v 1 -q:v 2 film/crew.jpg
ffmpeg -loglevel error -y -ss 102.75 -i film/bell.mp4 -frames:v 1 -q:v 2 film/guardians.jpg
ffmpeg -loglevel error -y -i /tmp/score24.wav -b:a 64k audio/bells.mp3
