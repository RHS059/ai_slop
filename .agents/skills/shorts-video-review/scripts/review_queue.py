#!/usr/bin/env python3
"""Resumable video-first review queue; Python 3.10+, ffmpeg, ffprobe."""
from __future__ import annotations
import argparse,csv,datetime,hashlib,json,math,os,re,shutil,subprocess,sys,tempfile
from pathlib import Path
from urllib.parse import parse_qs,urlparse

VERSION=1
ID=re.compile(r"^[A-Za-z0-9_-]{1,80}$")
TERMINAL={"reviewed","blocked"}
def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
def read(path): return json.loads(path.read_text(encoding="utf-8"))
def write(path,obj):
    path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent,delete=False,mode="w",encoding="utf-8") as f:
        json.dump(obj,f,ensure_ascii=False,indent=2); f.write("\n"); tmp=Path(f.name)
    tmp.replace(path)
def valid_id(x):
    if not isinstance(x,str) or not ID.fullmatch(x) or x in {".",".."}:raise ValueError("Invalid ID")
    return x
def get(d, *fields):
    for f in fields:
        if d.get(f) is not None and d.get(f)!="":return d[f]
    return None
def normalize(d,seq):
    fields={str(k).strip().lower().replace(" ","_"):v for k,v in d.items()}
    url=str(get(fields,"url","video_url","watch_url","url_link") or "")
    p=str(get(fields,"platform") or "").strip().lower()
    if p.startswith("youtube"):p="youtube"
    if "tiktok" in p:p="tiktok"
    if url:
        u=urlparse(url);h=(u.hostname or "").lower(); path=u.path.split("/")
        if h in {"youtube.com","www.youtube.com","m.youtube.com","youtu.be"}:
            p=p or "youtube"; found=path[-1] if h=="youtu.be" or "/shorts/" in u.path else parse_qs(u.query).get("v",[""])[0]
        elif h in {"tiktok.com","www.tiktok.com","m.tiktok.com"}:
            p=p or "tiktok"; found=path[-1] if "/video/" in u.path else ""
        else:found=""
    else:found=""
    source_id=str(get(fields,"platform_id","video_id","id") or found or f"item-{seq}")
    p=p or "local"
    jid=valid_id(p+"-"+source_id)
    if url and urlparse(url).scheme!="https":raise ValueError("Public source URLs must be HTTPS")
    return {"id":jid,"platform":p,"platform_id":source_id,"url":url,"title":get(fields,"video_title","title"),"creator":get(fields,"creator","channel"),"views":get(fields,"views","views_numeric"),"view_source":get(fields,"source","view_source"),"scope":get(fields,"format_fit","scope"),"published":get(fields,"posted_utc","published"),"observed":get(fields,"checked_utc","snapshot")}
def inputrows(path):
    if path.suffix.lower()==".xlsx":
        import openpyxl
        book=openpyxl.load_workbook(path,data_only=True)
        ws=book["Catalog"] if "Catalog" in book else book.active
        names=[]
        for row in ws.iter_rows():
            if not names:
                cand=[str(x.value or "").strip().lower() for x in row]
                if "video title" in cand and ("platform id" in cand or "watch" in cand):names=cand
                continue
            if not any(c.value for c in row):continue
            result={k:c.value for k,c in zip(names,row) if k}
            for label,k in (("watch","url"),("video link","url"),("view source","view_source")):
                if label in names and row[names.index(label)].hyperlink:result[k]=row[names.index(label)].hyperlink.target
            yield result
    elif path.suffix.lower()==".csv":
        with path.open(newline="",encoding="utf-8-sig") as f:yield from csv.DictReader(f)
    else:
        x=read(path); yield from (x.get("rows",[]) if isinstance(x,dict) else x)
def loc(a): return a.work/"jobs"/valid_id(a.id)
def owns(d, worker):return (d/"claim").exists() and (d/"claim").read_text().strip()==worker
def need(a):
    d=loc(a)
    if not owns(d,a.worker):raise ValueError("Worker does not own this job")
    return d,read(d/"job.json")
def seed(a):
    count=0
    jobs=a.work/"jobs";jobs.mkdir(parents=True,exist_ok=True)
    for i,raw in enumerate(inputrows(a.input),1):
        row=normalize(raw,i)
        if a.core_only and row["scope"] and str(row["scope"]).lower()!="core":continue
        d=jobs/row["id"]
        if (d/"job.json").exists():continue
        write(d/"job.json",{**row,"status":"queued","created_at":now()});count+=1
    print(json.dumps({"added":count}))
def claim(a):
    if not 0<=a.shard_index<a.shards:raise ValueError("Invalid shard")
    n=0
    for d in sorted((a.work/"jobs").glob("*")):
        if a.id and d.name!=a.id:continue
        job=read(d/"job.json")
        if job["status"] in TERMINAL or int(hashlib.sha256(d.name.encode()).hexdigest(),16)%a.shards!=a.shard_index:continue
        try:
            fd=os.open(d/"claim",os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
            with os.fdopen(fd,"w") as f:f.write(a.worker+"\n")
        except FileExistsError:continue
        try:
            job=read(d/"job.json")
            if job["status"] in TERMINAL:(d/"claim").unlink();continue
            write(d/"job.json",{**job,"status":("prepared" if (d/"media.json").exists() else "claimed"),"worker":a.worker,"claimed_at":now()})
        except Exception:
            (d/"claim").unlink(missing_ok=True);raise
        print(json.dumps(job,ensure_ascii=False));n+=1
        if n>=a.limit:break
def call(args,timeout=200):
    try:
        return subprocess.run([str(x) for x in args],check=True,timeout=timeout,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True).stdout
    except subprocess.CalledProcessError as e:
        tail=(e.stderr or e.stdout or "").splitlines()
        msg=next((x for x in reversed(tail) if x),"process failed")
        raise RuntimeError(msg[:300]) from None
def digest(p):
    h=hashlib.sha256()
    with p.open("rb") as f:
        for b in iter(lambda:f.read(2**20),b""):h.update(b)
    return h.hexdigest()
def probe(path,limit):
    j=json.loads(call(["ffprobe","-v","error","-show_streams","-show_format","-of","json",path],35))
    secs=float(j["format"]["duration"])
    if not math.isfinite(secs) or not 0<secs<=limit:raise ValueError("Unexpected runtime, or longer than the requested short-video limit")
    streams=j["streams"]
    if not any(x["codec_type"]=="video" for x in streams):raise ValueError("No video stream")
    return secs,any(x["codec_type"]=="audio" for x in streams)
def eligible(url,p,expected_id):
    u=urlparse(url); h=u.hostname; path=u.path
    if u.scheme!="https" or u.username or u.password or u.port is not None:return False
    if p=="youtube" and h in {"youtube.com","www.youtube.com","m.youtube.com","youtu.be"}:
       v=(path.split("/")[-1] if h=="youtu.be" or path.startswith("/shorts/") else parse_qs(u.query).get("v",[""])[0])
       return v==expected_id and bool(re.fullmatch(r"[A-Za-z0-9_-]{11}",v))
    if p=="tiktok" and h in {"tiktok.com","www.tiktok.com","m.tiktok.com"}:
       return bool(re.fullmatch(r"/@[a-zA-Z0-9_.-]+/video/"+re.escape(expected_id)+r"/?",path))
    return False
def prepare(a):
    d,j=need(a)
    if not a.rights.strip():raise ValueError("State the approved source or authorized media basis")
    if not 1<=a.fps<=4:raise ValueError("Visual review needs 1–4 frames/s")
    if (d/"media.json").exists():
        print(json.dumps(read(d/"media.json")));return
    assets=d/"evidence";assets.mkdir(exist_ok=True)
    src=None
    if a.file:
        src=a.file.resolve(strict=True)
        if not src.is_file():raise ValueError("Provide a local authorized video file")
    else:
        if not a.platform_download or not eligible(j["url"],j["platform"],j["platform_id"]):
            raise ValueError("Use --file or explicitly approved --platform-download on the matching public post")
        if not shutil.which("yt-dlp"):raise ValueError("yt-dlp is unavailable. Supply an authorized local video")
        out=d/"download"
        out.mkdir(exist_ok=True)
        # The worker does not override site restrictions, account state, region, identity or fingerprint.
        call(["yt-dlp","--ignore-config","--no-playlist","--no-cookies","--no-cookies-from-browser",
              "--no-cache-dir","--no-progress","--retries","0","--fragment-retries","0","--extractor-retries","0",
              "--socket-timeout","15","--max-filesize","100M","-S","res:720","--merge-output-format","mp4",
              "-o",str(out/"source.%(ext)s"),"--",j["url"]],150)
        fs=[p for p in out.iterdir() if p.is_file() and p.suffix.lower() in {".mp4",".webm",".mkv",".mov"}]
        if len(fs)!=1:raise ValueError("A single playable video download was not obtained")
        src=fs[0]
    if src.stat().st_size>120*1024*1024:raise ValueError("Source exceeds the 120 MiB job cap")
    duration,has_audio=probe(src,a.max_seconds)
    src_hash=digest(src)
    play=assets/"playback.mp4"
    call(["ffmpeg","-hide_banner","-v","error","-y","-i",src,"-map","0:v:0","-map","0:a:0?",
          "-vf","scale=w=540:h=960:force_original_aspect_ratio=decrease:force_divisible_by=2",
          "-c:v","libx264","-preset","veryfast","-pix_fmt","yuv420p","-c:a","aac","-movflags","+faststart",play])
    if has_audio:call(["ffmpeg","-hide_banner","-v","error","-y","-i",src,"-vn","-ac","1","-ar","16000","-c:a","pcm_s16le",assets/"audio.wav"])
    for prev in assets.glob("sheet-*.jpg"):prev.unlink()
    rate=a.fps
    vf=(f"setpts=PTS-STARTPTS,fps={rate},scale=132:235:force_original_aspect_ratio=decrease,"
        r"pad=132:249:(ow-iw)/2:0:color=black,drawtext=text='%{pts\:hms}':fontsize=11:fontcolor=white:x=3:y=h-th-2,"
        r"tile=6x4:padding=2:margin=2:color=0x202020")
    call(["ffmpeg","-hide_banner","-v","error","-y","-i",play,"-an","-vf",vf,"-fps_mode","vfr","-q:v","3",assets/"sheet-%03d.jpg"])
    sheets=sorted(p.name for p in assets.glob("sheet-*.jpg"))
    if not sheets:raise ValueError("No review sheets were produced")
    receipt={"version":VERSION,"id":j["id"],"source_url":j["url"],"source_bytes":src.stat().st_size,
             "source_sha256":src_hash,"playback_sha256":digest(play),"duration_seconds":round(duration,3),
             "has_audio":has_audio,"rights_basis":a.rights,
             "acquisition":"authorized local file" if a.file else "authorized public post download",
             "playback":"evidence/playback.mp4","audio":"evidence/audio.wav" if has_audio else None,
             "visual_sampling":{"fps":rate,"frames_per_sheet":24,"sheets":sheets},"prepared_at":now()}
    write(d/"media.json",receipt)
    write(d/"job.json",{**j,"status":"prepared"})
    print(json.dumps(receipt))
def asr(a):
    d,j=need(a);m=read(d/"media.json")
    if not m["has_audio"]:
        raise ValueError("No audio stream. Use transcript_status=no_audio after visual review.")
    path=a.model.resolve(strict=True)
    if not path.is_dir():raise ValueError("Supply a trusted local faster-whisper model directory")
    from faster_whisper import WhisperModel
    engine=WhisperModel(str(path),device=a.device,compute_type=("int8" if a.device=="cpu" else "float16"),local_files_only=True)
    parts,info=engine.transcribe(str(d/m["audio"]),language=a.language or None,vad_filter=True,beam_size=3)
    out=[{"start":round(s.start,3),"end":round(s.end,3),"text":s.text.strip()} for s in parts if s.text.strip()]
    if not out:raise ValueError("No speech recognized. Confirm silence by listening before assigning a transcript status")
    write(d/"asr-draft.json",{"language":info.language,"method":"local faster-whisper draft","transcript":out})
    print(json.dumps({"segments":len(out),"file":str(d/"asr-draft.json")}))
def string(x):return isinstance(x,str) and bool(x.strip())
def intervals(parts,dur,label,field,nmin):
    if not isinstance(parts,list) or len(parts)<nmin:raise ValueError("Incomplete "+label)
    end_before=0
    for p in parts:
        st,en=p.get("start"),p.get("end")
        if not all(type(v) in {int,float} and math.isfinite(v) for v in (st,en)) or st<end_before-.15 or not 0<=st<en<=dur+.30 or not string(p.get(field)):
            raise ValueError("Invalid timestamp or text in "+label)
        end_before=en
    return end_before
def verify(v,m):
    if v.get("id")!=m["id"] or v.get("playback_sha256")!=m["playback_sha256"]:raise ValueError("Wrong media ID or checksum")
    if v.get("media_reviewed") is not True:raise ValueError("No visual review attested")
    if v.get("visual_method") not in {"full playback","dense frames + motion checks"}:raise ValueError("Unsupported visual coverage")
    dur=m["duration_seconds"]
    last=intervals(v.get("visual"),dur,"visual timeline","seen",1)
    if v["visual"][0]["start"]>min(1.0,dur*.10) or last<dur-min(1.0,dur*.10):raise ValueError("Visual timeline does not cover the clip")
    for a,b in zip(v["visual"],v["visual"][1:]):
        if b["start"]-a["end"]>min(1.0,dur*.10):raise ValueError("Visual coverage has a gap")
    if "audio_reviewed" not in v:raise ValueError("Audio review state required")
    s=v.get("transcript_status")
    if m["has_audio"]:
        if v["audio_reviewed"] is not True or s not in {"speech","no_speech","unclear"}:raise ValueError("Audio stream needs independent review")
    elif s!="no_audio" or v["audio_reviewed"] is not False:raise ValueError("Clip has no audio stream")
    if s=="speech":
        if not string(v.get("language")):raise ValueError("Speech needs a language")
        intervals(v.get("transcript"),dur,"transcript","text",1)
    elif v.get("transcript")!=[] or not string(v.get("audio_notes")):raise ValueError("Explain why there is no transcript")
    if s=="unclear" and v.get("rating")!="Not rated":raise ValueError("Do not rate a story with unclear audio")
    intervals(v.get("beats"),dur,"story beats","summary",1)
    phases={"hook","setup","escalation","reveal","payoff","tag","other"}
    for beat in v["beats"]:
        if beat.get("phase") not in phases or not string(beat.get("evidence")):raise ValueError("Beat needs phase and observed evidence")
    if v.get("rating") not in {"Good","Bad","Not rated"} or not string(v.get("rating_reason")):
        raise ValueError("Rating and reason required")
    if not string(v.get("rule")) or not string(v.get("payoff_type")):raise ValueError("Rule and payoff type required")
    if not isinstance(v.get("content_flags"),list):raise ValueError("content_flags must be a list")
def finish(a):
    d,j=need(a);m=read(d/"media.json")
    if digest(d/m["playback"])!=m["playback_sha256"]:raise ValueError("Playback file changed")
    v=read(a.review);verify(v,m)
    write(d/"review.json",{**v,"schema_version":VERSION,"source_sha256":m["source_sha256"],"duration_seconds":m["duration_seconds"],"reviewer":a.worker,"reviewed_at":now()})
    write(d/"job.json",{**j,"status":"reviewed","reviewed_at":now()});(d/"claim").unlink()
def block(a):
    d,j=need(a)
    write(d/"job.json",{**j,"status":"blocked","block_category":a.category,"block_reason":a.reason,"blocked_at":now()})
    (d/"claim").unlink()
def release(a):
    d,j=need(a)
    write(d/"job.json",{**j,"status":"prepared" if (d/"media.json").exists() else "queued"})
    (d/"claim").unlink()
def export(a):
    jobs=[]; count={}
    for d in sorted((a.work/"jobs").glob("*")):
        j=read(d/"job.json");s=j["status"];count[s]=count.get(s,0)+1
        row={k:j.get(k) for k in ("id","platform","platform_id","url","title","creator","views","view_source","published","observed","scope","status","block_category","block_reason")}
        p=d/"review.json"
        if s=="reviewed":
            if not p.exists():raise ValueError("Missing sealed review")
            v=read(p);m=read(d/"media.json");verify(v,m)
            row.update(duration=v["duration_seconds"],story_rule=v["rule"],story_beats=v["beats"],rating=v["rating"],
                       rating_reason=v["rating_reason"],payoff_type=v["payoff_type"],visual_method=v["visual_method"],
                       transcript_status=v["transcript_status"],source_sha256=v["source_sha256"],reviewed_at=v["reviewed_at"],
                       review_path=str(p.relative_to(a.work)),transcript_path=str(p.relative_to(a.work)) if v["transcript_status"]=="speech" else "")
        jobs.append(row)
    if a.out.suffix==".csv":
        a.out.parent.mkdir(exist_ok=True,parents=True)
        names=list(dict.fromkeys(k for j in jobs for k in j))
        with a.out.open("w",encoding="utf-8",newline="") as f:
            w=csv.DictWriter(f,fieldnames=names);w.writeheader()
            for x in jobs:
                vals={k:json.dumps(v,ensure_ascii=False) if isinstance(v,list) else v for k,v in x.items()}
                # Do not turn externally authored titles into spreadsheet formulas.
                w.writerow({k:"'"+v if isinstance(v,str) and v.lstrip().startswith(("=","+","-","@")) else v for k,v in vals.items()})
    else:write(a.out,{"counts":count,"rows":jobs})
    print(json.dumps(count))
def main():
    ap=argparse.ArgumentParser();ap.add_argument("--work",type=Path,required=True); sp=ap.add_subparsers(dest="command",required=True)
    def sub(name,fn,worker=False,job=False):
        q=sp.add_parser(name);q.set_defaults(fn=fn)
        if worker:q.add_argument("--worker",required=True)
        if job:q.add_argument("--id",required=True)
        return q
    q=sub("seed",seed);q.add_argument("input",type=Path);q.add_argument("--core-only",action="store_true")
    q=sub("claim",claim,True);q.add_argument("--id");q.add_argument("--limit",type=int,default=1);q.add_argument("--shard-index",type=int,default=0);q.add_argument("--shards",type=int,default=1)
    q=sub("prepare",prepare,True,True)
    g=q.add_mutually_exclusive_group(required=True);g.add_argument("--file",type=Path);g.add_argument("--platform-download",action="store_true")
    q.add_argument("--rights",required=True);q.add_argument("--fps",type=int,default=2);q.add_argument("--max-seconds",type=int,default=180)
    q=sub("asr",asr,True,True);q.add_argument("--model",type=Path,required=True);q.add_argument("--language");q.add_argument("--device",choices=["cpu","cuda"],default="cpu")
    q=sub("finish",finish,True,True);q.add_argument("--review",type=Path,required=True)
    q=sub("block",block,True,True);q.add_argument("--category",required=True,choices=["access","permission","source_missing","media_invalid","transcriber_missing","limit","other"]);q.add_argument("--reason",required=True)
    sub("release",release,True,True)
    q=sub("export",export);q.add_argument("--out",type=Path,required=True)
    a=ap.parse_args();a.work=a.work.resolve()
    if hasattr(a,"worker"):valid_id(a.worker)
    if hasattr(a,"limit") and not 1<=a.limit<=100:raise ValueError("Batch limit must be 1..100")
    a.fn(a)
if __name__=="__main__":
    try:main()
    except (ValueError,RuntimeError,OSError,KeyError,ImportError,subprocess.TimeoutExpired) as e:
        print(str(e),file=sys.stderr);sys.exit(2)
