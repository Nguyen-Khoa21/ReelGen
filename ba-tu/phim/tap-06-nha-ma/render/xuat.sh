# hình và tiếng làm song song, rồi ghép thành video.mp4
# nhạc nền dài 65 s, phim dài hơn: sau khoảng lặng ở câu bé Bún, nhạc vào lại từ đầu bài
set -e
# lời của bà và bé Bún hạ thấp xuống, để không đè dòng tít tờ báo và dĩa thịt
sed -i -E "/,(ba|bun),,/s/pos\(540,1370\)/pos(540,1520)/" render/captions.ass
( python ../sfx_mix.py | grep "<<\|flagged"; sed -e 's/q0 + 4)/q0 + 7.2)/' -e 's/^bed \*= np.maximum/i1 = int(q1 * SR); bed[i1:] = bed[:n - i1].copy(); &/' ../tron_nhac.py > render/tron_nhac.py; grep -c 'i1 = int' render/tron_nhac.py; python render/tron_nhac.py | tail -1 ) & A=$!
ffmpeg -v error -y -framerate 30 -i render/frames/%05d.jpg -frames:v 2121 -vf 'ass=render/captions.ass:fontsdir=render/fonts,format=yuv420p' -c:v libx264 -preset fast -crf 18 render/hinh.mp4 & B=$!
wait $A; wait $B
ffmpeg -v error -y -i render/hinh.mp4 -i render/vo/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest video.mp4
ffprobe -v error -show_entries stream=codec_type,nb_frames,duration -of csv=p=0 video.mp4
