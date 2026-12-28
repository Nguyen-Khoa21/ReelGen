# hình và tiếng làm song song, rồi ghép thành video.mp4
set -e
( python ../sfx_mix.py | grep "<<\|flagged"; sed 's/q0 + 4)/q0 + 6.5)/' ../tron_nhac.py > render/tron_nhac.py; python render/tron_nhac.py | tail -1 ) & A=$!
ffmpeg -v error -y -framerate 30 -i render/frames/%05d.jpg -frames:v 2005 -vf 'ass=render/captions.ass:fontsdir=render/fonts,format=yuv420p' -c:v libx264 -preset fast -crf 18 render/hinh.mp4 & B=$!
wait $A; wait $B
ffmpeg -v error -y -i render/hinh.mp4 -i render/vo/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest video.mp4
ffprobe -v error -show_entries stream=codec_type,nb_frames,duration -of csv=p=0 video.mp4
