"""Render a portable episode with the bundled character engine and local media."""
import argparse, base64, functools, hashlib, http.server, json, os, shutil, subprocess, threading
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
REVISION = "0f66ed74c46b4626108ad9817a521627af881a8c"

def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

def render(preview, project_path):
    project=read_json(project_path)
    output=(ROOT/project["output_directory"]).resolve()
    if not output.is_relative_to(ROOT) or output==ROOT:
        raise ValueError("Use a dedicated episode output folder inside the studio")
    output.mkdir(parents=True,exist_ok=True)
    video_file=output/project["filename"]
    frame_count=round(project["duration"]*30)
    shutil.copyfile(ROOT/"engine/toon-local.js", output/"toon-local.js")
    digest=hashlib.sha256((output/"toon-local.js").read_bytes()).hexdigest()
    mouth = read_json(ROOT/project["mouth"])
    if len(mouth) != len(project["characters"]) or any(len(track) != frame_count for track in mouth):
        raise ValueError("Mouth track must match characters and frame count")
    shutil.copyfile(ROOT/project["mouth"], output/"mouth.json")
    config={"ffmpeg": os.environ.get("FFMPEG", "ffmpeg"), "ffprobe": os.environ.get("FFPROBE", "ffprobe"), "chromium_executable": os.environ.get("CHROMIUM_PATH")}
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=str(ROOT)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    frames=project.get("review_frames", [round((frame_count-1)*i/7) for i in range(8)])
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(executable_path=config["chromium_executable"],args=["--disable-dev-shm-usage"])
        page=browser.new_page()
        page.on("pageerror",lambda err: print(err,flush=True))
        try:
            page.goto(f"http://127.0.0.1:{server.server_port}/{project['page']}?build=/{output.relative_to(ROOT).as_posix()}/")
            page.wait_for_function("window.ready === true",timeout=30000)
            checks = project.get("geometry_checks", [])
            if checks:
                result = page.evaluate("""({checks, count}) => {
                    if (typeof window.sceneMetrics !== 'function') throw Error('Missing sceneMetrics');
                    return checks.map(rule => {
                        const low = rule.min ?? -Infinity, high = rule.max ?? Infinity;
                        const first = Math.ceil(rule.start * 30), last = Math.min(count-1, Math.floor(rule.end * 30));
                        if(first<0 || first>last || low>high) throw Error('Invalid interval: '+rule.metric);
                        let min=Infinity, max=-Infinity, failed=null;
                        for(let n=first;n<=last;n++){
                            const value=window.sceneMetrics(n/30)[rule.metric];
                            if(!Number.isFinite(value)) throw Error('Missing measurement: '+rule.metric);
                            min=Math.min(value,min); max=Math.max(value,max);
                            if(failed===null && (value<low || value>high)) failed={frame:n,value};
                        }
                        return {rule,frames:last-first+1,min,max,failed};
                    });
                }""", {"checks":checks,"count":frame_count})
                (output/"geometry-qa.json").write_text(json.dumps(result,indent=2),encoding="utf-8")
                failures = [row for row in result if row["failed"] is not None]
                if failures:
                    raise ValueError(f"Scene geometry outside limits: {failures}")
            def capture(i):
                return base64.b64decode(page.evaluate("n=>window.drawFrame(n)",i))
            if preview:
                import io
                sheet=Image.new("RGB",(4*270,2*480))
                for idx,i in enumerate(frames):
                    sheet.paste(Image.open(io.BytesIO(capture(i))).resize((270,480)),((idx%4)*270,(idx//4)*480))
                sheet.save(output/"oyunculuk.jpg",quality=96)
                return
            partial=video_file.with_suffix(".partial.mp4")
            cmd=[config["ffmpeg"],"-y","-v","error","-f","image2pipe","-framerate","30","-vcodec","mjpeg","-i","-","-i",str(ROOT/project["audio_master"]),"-map","0:v","-map","1:a","-c:v","libx264","-preset","fast","-crf","18","-pix_fmt","yuv420p","-c:a","copy","-movflags","+faststart",str(partial)]
            proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
            try:
                for i in range(frame_count):
                    proc.stdin.write(capture(i))
                    if i%150==0:print("Frame",i,flush=True)
                proc.stdin.close()
                if proc.wait():raise RuntimeError("FFmpeg encode failed")
            finally:
                if proc.poll() is None:proc.kill();proc.wait()
            subprocess.run([config["ffmpeg"],"-xerror","-v","error","-i",str(partial),"-f","null","-"],check=True)
            info=json.loads(subprocess.check_output([config["ffprobe"],"-v","error","-show_streams","-of","json",str(partial)]))
            video,audio=info["streams"]
            assert int(video["nb_frames"])==frame_count and video["width"]==1080 and video["height"]==1920
            assert abs(float(audio["duration"])-project["duration"])<.04 and abs(float(video["duration"])-project["duration"])<.02
            os.replace(partial,video_file)
            (output/"qa.json").write_text(json.dumps(dict(revision=REVISION,toon_sha256=digest,frames=frame_count,duration=project["duration"],full_decode=True,audio=project["audio_master"],renderer=project.get("renderer","Kodla Ciz Toon.draw + local Canvas actor motion / painted sets")),indent=2))
        finally:
            browser.close();server.shutdown();server.server_close()

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--preview",action="store_true")
    parser.add_argument("--project",type=Path,default=ROOT/"episodes/yagmur-bayragi/project.json")
    args=parser.parse_args()
    render(args.preview,args.project)
