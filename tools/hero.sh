#!/bin/sh
# Makes the homepage's opening videos from the two originals: sh tools/hero.sh WIDE.mp4 TALL.mp4 (needs ffmpeg)
# The last 0.8 s dissolves into the first 0.8 s, so the loop has no jump. Sound is removed.
set -e
out=$(dirname "$0")/../public/hero; mkdir -p "$out"
make() { # original, name, width, quality (lower is better and bigger)
  len=$(ffprobe -v error -select_streams v -show_entries stream=duration -of csv=p=0 "$1")
  ffmpeg -v error -y -i "$1" -filter_complex "[0:v]scale=$3:-2:flags=lanczos,format=yuv420p,split[a][b];[a]trim=0.8,setpts=PTS-STARTPTS[a];[b]trim=0:0.8,setpts=PTS-STARTPTS[b];[a][b]xfade=duration=0.8:offset=$(echo "$len - 1.64" | bc),format=yuv420p[v]" \
    -map '[v]' -map_metadata -1 -c:v libx264 -preset veryslow -profile:v high -crf "$4" -movflags +faststart "$out/$2.mp4"
  # The still shown while the video loads is its first frame, so nothing jumps when it starts.
  ffmpeg -v error -y -i "$out/$2.mp4" -frames:v 1 -c:v libwebp -quality 80 -compression_level 6 "$out/$2.webp"
}
make "$1" wide 1920 27
make "$2" tall 864 28
ffmpeg -v error -y -i "$out/wide.mp4" -frames:v 1 -vf scale=960:-2 -c:v libwebp -quality 78 -compression_level 6 "$out/wide-s.webp"
