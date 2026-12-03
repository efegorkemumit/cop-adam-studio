"""Trim and independently transcribe each casting take. Preserve all recognized words."""
import argparse, hashlib, json, sys, wave, difflib
from pathlib import Path
import numpy as np
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("--runtime",required=True,type=Path)
args=parser.parse_args()
cfg=json.loads(args.runtime.read_text("utf8"))["asr"]
sys.path.insert(0,cfg["deps"])
from faster_whisper import WhisperModel
model=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=6,download_root=cfg["models"],local_files_only=True)
root=Path(__file__).resolve().parent
takes=json.loads((root/"takes.json").read_text("utf8"))
def spelling(t):
    return "".join(c for c in t.replace("İ","i").replace("I","ı").lower() if c.isalpha())
for take,roles in takes.items():
    for role,line in roles.items():
        for file in sorted((root/"work"/take).glob(role+"[0-9]*.wav")):
            result=file.with_suffix(".alignment.json")
            signature=hashlib.sha256(file.read_bytes()+line["prompt"].encode()).hexdigest()
            if result.exists() and json.loads(result.read_text("utf8")).get("signature")==signature:
                continue
            with wave.open(str(file)) as f:
                rate=f.getframerate()
                samples=np.frombuffer(f.readframes(f.getnframes()),np.int16)
            indices=np.flatnonzero(np.abs(samples.astype(float))>max(90,np.max(np.abs(samples.astype(float)))*.012))
            if not len(indices):continue
            samples=samples[max(0,indices[0]-round(rate*.055)):min(len(samples),indices[-1]+round(rate*.095))]
            trimmed=file.parent/("trimmed-"+file.name)
            with wave.open(str(trimmed),"wb") as f:
                f.setparams((1,2,rate,0,"NONE",""));f.writeframes(samples.tobytes())
            segments,_=model.transcribe(str(trimmed),language="tr",beam_size=5,word_timestamps=True,
                condition_on_previous_text=False,vad_filter=False)
            words=[dict(word=w.word.strip(),start=w.start,end=min(len(samples)/rate,w.end)) for seg in segments for w in seg.words if w.end>w.start]
            heard=" ".join(w["word"] for w in words)
            ratio=difflib.SequenceMatcher(None,spelling(heard),spelling(line["prompt"])).ratio()
            result.write_text(json.dumps(dict(signature=signature,transcript=heard,similarity=ratio,seconds=len(samples)/rate,words=words),ensure_ascii=False,indent=2),"utf8")
            print(take,role,file.name,round(len(samples)/rate,2),heard,round(ratio,3),flush=True)
