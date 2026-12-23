export SPP=3 TH=2
python3 -W ignore anim.py range 1080 0 120 > out/r1.log 2>&1 &
python3 -W ignore anim.py range 1080 120 240 > out/r2.log 2>&1 &
wait
ffmpeg -y -v error -framerate 24 -i out/f1080/%04d.jpg -i out/zvuk.wav -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -t 10 out/Bob_Klik_Lili_test.mp4
ffmpeg -y -v error -i out/Bob_Klik_Lili_test.mp4 -vf "fps=2,scale=200:-1,tile=10x2" -frames:v 1 out/final_sheet.jpg
ffprobe -v error -select_streams v -show_entries stream=width,height,r_frame_rate,nb_frames:format=duration -of csv=p=0 out/Bob_Klik_Lili_test.mp4; echo BKL_DONE
