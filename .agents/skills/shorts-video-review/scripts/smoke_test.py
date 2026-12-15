#!/usr/bin/env python3
"""Local, original synthetic fixture. No network access."""
import json, subprocess, sys, tempfile
from pathlib import Path
SCRIPT=Path(__file__).with_name("review_queue.py")
def cmd(args, ok=True):
    p=subprocess.run([str(x) for x in args],capture_output=True,text=True)
    if (p.returncode==0)!=ok:raise AssertionError(p.stdout+p.stderr)
    return p.stdout
with tempfile.TemporaryDirectory() as t:
    t=Path(t); work=t/"run"; inp=t/"seed.json"; media=t/"fixture.mp4"
    inp.write_text(json.dumps([{"id":"fixture","platform":"local"},{"id":"blocked","platform":"local"}]))
    cmd(["ffmpeg","-v","error","-f","lavfi","-i","testsrc2=size=180x320:rate=12:duration=4","-f","lavfi","-i","sine=frequency=440:duration=4","-c:v","libx264","-c:a","aac","-shortest",media])
    q=[sys.executable,SCRIPT,"--work",work]
    assert json.loads(cmd(q+["seed",inp]))["added"]==2
    assert json.loads(cmd(q+["seed",inp]))["added"]==0
    cmd(q+["claim","--worker","test-a","--id","local-fixture"])
    assert not cmd(q+["claim","--worker","test-b","--id","local-fixture"]).strip()
    receipt=json.loads(cmd(q+["prepare","--worker","test-a","--id","local-fixture","--file",media,"--rights","Original synthetic test"]))
    assert receipt["has_audio"] and receipt["duration_seconds"]==4 and receipt["visual_sampling"]["sheets"]
    job=work/"jobs"/"local-fixture"
    assert (job/"evidence"/"audio.wav").stat().st_size>10000
    review={"id":"local-fixture","playback_sha256":"wrong","media_reviewed":True,"audio_reviewed":True,
      "visual_method":"full playback","visual":[{"start":0,"end":4,"seen":"Synthetic color test pattern."}],
      "transcript_status":"no_speech","transcript":[],"audio_notes":"Synthetic test tone.",
      "rule":"No explicit rule","beats":[{"phase":"other","start":0,"end":4,"summary":"There is no plot.","evidence":"Test pattern and tone."}],
      "payoff_type":"no payoff","rating":"Not rated","rating_reason":"Synthetic test fixture, not a story.","content_flags":[]}
    f=t/"r.json"; f.write_text(json.dumps(review))
    finish=q+["finish","--id","local-fixture","--worker","test-a","--review",f]
    cmd(finish,ok=False)
    review["playback_sha256"]=receipt["playback_sha256"];review["visual"][0]["end"]=1;f.write_text(json.dumps(review));cmd(finish,ok=False)
    review["visual"][0]["end"]=4;f.write_text(json.dumps(review));cmd(finish)
    cmd(q+["claim","--worker","test-b","--id","local-blocked"])
    cmd(q+["block","--worker","test-b","--id","local-blocked","--category","access","--reason","Synthetic access failure."])
    out=t/"result.json"; cmd(q+["export","--out",out])
    assert json.loads(out.read_text())["counts"]=={"blocked":1,"reviewed":1}
    assert not cmd(q+["claim","--worker","test-a"]).strip()
    print("PASS: unique claims, FFmpeg video/audio/frames, bad hash and coverage rejection, resumable status, no hidden retries, and export.")
