# LF1 episode 1 (6:00, 1920x1080, 30 fps)

1. `python3 build_vo.py synth <workdir>`: voices (kokoro) and `lf1_vo.js`; `time` only moves the lines after editing `lines.py`
2. `bash build.sh <workdir>`: joins the shared engine head, set, characters and `ep_lib/ep_scenes/ep_main` into `lf1.js` + `lf1.html`
3. `node probe.js k n`: finds pops of hands and heads inside a shot (whole film in 5 s with 4 processes); `rep.sh` sums it up
4. `node capture_range.js <outdir> <scale> <f0> <f1> <step> <k> <n>`: frames, resumable, run 4 in parallel (about 2.7 fps at 1080p)
5. `python3 mk_audio.py <workdir>`, `python3 mix_raw.py lf1_audio.json lf1_raw.wav`, `bash master.sh <measured LUFS>`: own sound effects, music, fixed gain + limiter (loudnorm made silent scenes loud)

Lesson: `smoothPose` in `ep_main.js` averages the rig over neighbouring frames of one shot, so poses switched with `on()` ease instead of popping.
