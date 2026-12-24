#!/bin/sh
# Final export. JPEG frames are full range BT.601; convert to standard BT.709 limited range (yuv420p) so players show the right colours.
cd "$(dirname "$0")/render" && ffmpeg -y -loglevel error -framerate 30 -i frames/%05d.jpg -i vo/mix.wav \
  -vf "ass=captions.ass:fontsdir=fonts,scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p" \
  -c:v libx264 -preset slow -crf 16 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart out.mp4
