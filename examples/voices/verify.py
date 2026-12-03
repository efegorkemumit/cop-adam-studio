"""Decode the muxed examples and compare each speech onset and waveform with the reference WAV."""
import argparse, json, subprocess, wave
from pathlib import Path
import numpy as np
from scipy.signal import correlate, correlation_lags
p=argparse.ArgumentParser(description=__doc__)
p.add_argument("--ffmpeg",default="ffmpeg");p.add_argument("--ffprobe",default="ffprobe")
p.add_argument("--out",type=Path,default=Path(__file__).resolve().parent)
args=p.parse_args();folder=args.out;here=Path(__file__).resolve().parent
scene=json.loads((here/"manifest.json").read_text("utf8"))
for key,take in scene["takes"].items():
    video=folder/(key+".mp4")
    mix=folder/(key+".wav")
    with wave.open(str(mix)) as f:
        rate=f.getframerate();x=np.frombuffer(f.readframes(f.getnframes()),np.int16).astype(float)/32768
    raw=subprocess.check_output([args.ffmpeg,"-v","error","-i",str(video),"-map","0:a:0","-ar",str(rate),"-ac","1","-f","f32le","pipe:1"])
    y=np.frombuffer(raw,"<f4")
    streams=json.loads(subprocess.check_output([args.ffprobe,"-v","error","-show_streams","-of","json",str(video)]))["streams"]
    assert len(streams)==2
    sv=next(s for s in streams if s["codec_type"]=="video")
    sa=next(s for s in streams if s["codec_type"]=="audio")
    assert int(sv["nb_frames"])==scene["frames"] and sv["avg_frame_rate"]=="30/1"
    assert abs(float(sa["duration"])-scene["frames"]/scene["fps"])<.035
    report=[]
    for line in take["lines"]:
        lo=round(line["start"]*rate);hi=lo+round(line["seconds"]*rate)
        # The expected AAC priming offset is zero once the MP4 edit list is applied.
        a=x[lo:hi];b=y[lo:hi];cc=correlate(b,a,method="fft")
        lags=correlation_lags(len(b),len(a))
        lag=int(lags[np.argmax(cc)]);r=float(np.corrcoef(a,b)[0,1])
        assert abs(lag)<=3 and r>.96,(line["character"],lag,r)
        report.append(dict(character=line["character"],wav_mux_offset_samples=lag,correlation=round(r,5)))
    q=folder/(key+".qa.json");record=json.loads(q.read_text("utf8"));record.update(mux_validation=report,
        size=[sv["width"],sv["height"]],duration=float(sv["duration"]))
    q.write_text(json.dumps(record,indent=2),"utf8")
    print(key,report,flush=True)
