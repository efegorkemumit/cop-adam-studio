"""Re-render both takes from bundled WAVs, word timings and the relay source scene."""
import argparse, base64, hashlib, json, subprocess, sys, wave
from pathlib import Path
from urllib.parse import urlparse, unquote
import numpy as np
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
def read_json(path):
    return json.loads(path.read_text("utf8"))

def wav_read(path):
    with wave.open(str(path)) as f:
        assert (f.getnchannels(),f.getsampwidth())==(1,2)
        return f.getframerate(), np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(float)/32768

def wav_write(path,rate,a):
    with wave.open(str(path),"wb") as f:
        f.setparams((1,2,rate,0,"NONE",""))
        f.writeframes((np.clip(a,-1,.9999)*32768).round().astype("<i2").tobytes())

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--scene",type=Path,default=ROOT/"episodes/yagmur-bayragi",help="Directory containing the original Yağmur Bayrağı scene.js")
    ap.add_argument("--tools",type=Path,default=ROOT/"scripts/yumurta",help="Directory containing ground-stride.mjs and turkish_visemes.py")
    ap.add_argument("--toon",type=Path,default=ROOT/"engine/toon-local.js",help="Compiled toon-local.js with closed viseme support")
    ap.add_argument("--three",type=Path,default=ROOT/"engine",help="Directory of the Three.js module used by the scene import map")
    ap.add_argument("--ffmpeg",default="ffmpeg")
    ap.add_argument("--chromium")
    ap.add_argument("--output",type=Path,default=ROOT/"build/voices")
    args=ap.parse_args()
    out=args.output.resolve();out.mkdir(parents=True,exist_ok=True)
    sys.path.insert(0,str(args.tools.resolve()))
    from turkish_visemes import turkish_track
    cfg=read_json(HERE/"manifest.json")
    scene=args.scene.resolve()
    js=(scene/"scene.js").read_text("utf8")
    marker="cam=camera(t,...a,h)"
    assert js.count(marker)==1,"Unexpected scene camera API"
    # Isolate cues in a cinematic close-up; leave the umbrella and water inserts at their original framing.
    js=js.replace(marker,"cam=(t<39.43 ? [a[0].x+.135,1.35,1.60] : t>=42.02 && t<44.78 ? [a[1].x+.015,1.38,1.48] : camera(t,...a,h))")
    first=cfg["source_start_frame"]; count=cfg["frames"]; fps=cfg["fps"]; rate=24000
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=args.chromium) if args.chromium else pw.chromium.launch()
        for key,take in cfg["takes"].items():
            samples=np.zeros(round(count/fps*rate))
            tracks=[[[0,"rest_closed"] for _ in range(1350)] for _ in range(2)]
            for i,line in enumerate(take["lines"]):
                sr,x=wav_read(HERE/line["stem"])
                assert sr==rate and len(x)>0
                start=round(line["start"]*rate)
                assert start+len(x)<=len(samples),"Speech overrun"
                samples[start:start+len(x)]+=x
                n=round(line["start"]*fps)
                sub=turkish_track(x,sr,line["words"],round(len(x)/sr*fps))
                tracks[i][first+n:first+n+len(sub)]=sub
            wavfile=out/(key+".wav")
            wav_write(wavfile,rate,samples)
            origin="http://127.0.0.1:8761"
            page=browser.new_page()
            def local(route):
                url=unquote(urlparse(route.request.url).path)
                if url=="/take/mouth.json":return route.fulfill(content_type="application/json",body=json.dumps(tracks))
                if url=="/take/toon-local.js":return route.fulfill(content_type="text/javascript",path=str(args.toon))
                if url=="/episodes/yagmur-bayragi/scene.js":return route.fulfill(content_type="text/javascript",body=js)
                paths=[("/episodes/yagmur-bayragi/",scene),("/scripts/yumurta/",args.tools.resolve()),("/engine/",args.three.resolve()),
                       ("/vendor/yumurta-stili/engine/node_modules/three/build/",args.three.resolve())]
                for prefix,base in paths:
                    if url.startswith(prefix):
                        file=(base/url[len(prefix):]).resolve()
                        if file.is_relative_to(base) and file.is_file():
                            mime={".js":"text/javascript",".mjs":"text/javascript",".png":"image/png",".html":"text/html"}[file.suffix]
                            return route.fulfill(content_type=mime,path=str(file))
                route.abort()
            page.route("**/*",local)
            page.goto(origin+"/episodes/yagmur-bayragi/scene.html?build=/take/")
            page.wait_for_function("window.ready===true",timeout=40000)
            dest=out/(key+".mp4");partial=out/(key+".partial.mp4")
            cmd=[args.ffmpeg,"-y","-v","error","-f","image2pipe","-framerate",str(fps),"-vcodec","mjpeg","-i","pipe:0",
                "-i",str(wavfile),"-map","0:v","-map","1:a","-vf","scale=540:960:flags=lanczos","-c:v","libx264","-crf","17",
                "-preset","fast","-pix_fmt","yuv420p","-c:a","aac","-b:a","128k","-movflags","+faststart",str(partial)]
            proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
            try:
                for frame in range(first,first+count):
                    jpg=page.evaluate("n=>window.drawFrame(n)",frame)
                    proc.stdin.write(base64.b64decode(jpg))
                proc.stdin.close()
                if proc.wait():raise ValueError("FFmpeg encode failed")
                subprocess.run([args.ffmpeg,"-v","error","-xerror","-i",str(partial),"-f","null","-"],check=True)
                partial.replace(dest)
            finally:
                if proc.poll() is None:proc.kill();proc.wait()
                partial.unlink(missing_ok=True)
                page.close()
            checks=[]
            for track in tracks:
                segment=track[first:first+count]
                checks.append({g:sum(v[1]==g for v in segment) for g in sorted({v[1] for v in segment})})
            (out/(key+".qa.json")).write_text(json.dumps(dict(frames=count,rate=fps,full_decode=True,voice_frames=checks,
                video_sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),audio_sha256=hashlib.sha256(wavfile.read_bytes()).hexdigest()),indent=2),"utf8")
            print(dest,flush=True)
        browser.close()

if __name__=="__main__":main()
