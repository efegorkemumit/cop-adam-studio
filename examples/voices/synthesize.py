"""Generate fresh Turkish casting takes from locally created synthetic voice identities."""
import argparse
import hashlib
import json
import os
import tempfile
from pathlib import Path
os.environ.update(HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1", HF_HUB_DISABLE_TELEMETRY="1")
import soundfile as sf
import torch
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

HERE = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--runtime", type=Path, required=True)
parser.add_argument("--voices", type=Path, required=True)
parser.add_argument("--seed-offset",type=int,default=0)
parser.add_argument("--role",choices=["eda","can"])
parser.add_argument("--take",choices=["a","b"])
args = parser.parse_args()
cfg = json.loads(args.runtime.read_text("utf8"))["tts"]
model = ChatterboxMultilingualTTS.from_local(Path(cfg["models"]), device="cuda", t3_model=cfg["variant"])
torch.set_num_threads(4)
for take, cast in json.loads((HERE/"takes.json").read_text("utf8")).items():
    if args.take and args.take != take:
        continue
    for role, opts in cast.items():
        if args.role and args.role != role:
            continue
        folder=HERE/"work"/take
        folder.mkdir(parents=True,exist_ok=True)
        out=folder/(role+str(args.seed_offset)+".wav")
        ref=args.voices/opts["voice"]/"tr.wav"
        seed=opts["seed"]+args.seed_offset
        meta=out.with_suffix(".json")
        spec={"text":opts["prompt"],"role":role,"reference_sha256":hashlib.sha256(ref.read_bytes()).hexdigest(),
              "revision":cfg["revision"],"variant":cfg["variant"],"voice":opts["voice"],"seed":seed,"language":"tr",
              "exaggeration":opts["exaggeration"],"temperature":opts["temperature"],"cfg_weight":0.,"repetition_penalty":1.75}
        signature=hashlib.sha256(json.dumps(spec,sort_keys=True,ensure_ascii=False).encode()).hexdigest()
        if out.is_file() and meta.is_file():
            old=json.loads(meta.read_text("utf8"))
            if old.get("signature")==signature and old.get("sha256")==hashlib.sha256(out.read_bytes()).hexdigest():
                continue
        with tempfile.TemporaryDirectory(dir=folder) as temporary:
            torch.manual_seed(seed)
            wav=model.generate(opts["prompt"],language_id="tr",audio_prompt_path=str(ref),
                exaggeration=opts["exaggeration"],cfg_weight=0.,
                temperature=opts["temperature"],repetition_penalty=1.75).squeeze().detach().cpu().numpy()
            audio=Path(temporary)/"take.wav"
            sf.write(audio,wav,model.sr,subtype="PCM_16")
            metadata=Path(temporary)/"take.json"
            metadata.write_text(json.dumps({**spec,"signature":signature,"sha256":hashlib.sha256(audio.read_bytes()).hexdigest()},
                                          ensure_ascii=False,indent=2),"utf8")
            os.replace(audio,out)
            os.replace(metadata,meta)
            print(take,role,round(len(wav)/model.sr,2),flush=True)
