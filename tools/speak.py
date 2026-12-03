"""Render one line with a voice selected in the offline audition gallery."""
import argparse
import json
import os
import tempfile
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "examples" / "voice-library"


def load_piper(model_file):
    from onnxruntime import InferenceSession, SessionOptions
    from piper.config import PiperConfig
    from piper.voice import PiperVoice

    config = json.loads(Path(str(model_file) + ".json").read_text("utf8"))
    options = SessionOptions()
    options.intra_op_num_threads = 3
    options.inter_op_num_threads = 1
    session = InferenceSession(str(model_file), sess_options=options, providers=["CPUExecutionProvider"])
    return PiperVoice(session=session, config=PiperConfig.from_dict(config))


def piper_line(model, text, speaker, target):
    from piper.config import SynthesisConfig

    with wave.open(str(target), "wb") as wav:
        model.synthesize_wav(text, wav, syn_config=SynthesisConfig(speaker_id=speaker))


def kokoro_line(folder, row, text, target):
    os.environ.update(HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1")
    import soundfile as sf
    import torch
    from kokoro import KModel, KPipeline

    torch.set_num_threads(3)
    repo = "hexgrad/Kokoro-82M"
    model = KModel(repo_id=repo, config=str(folder / "config.json"),
                   model=str(folder / "kokoro-v1_0.pth")).to("cpu").eval()
    pipeline = KPipeline(lang_code="e", repo_id=repo, model=model, device="cpu")
    voice = folder / "voices" / (row["source_voice"] + ".pt")
    chunks = [part.audio for part in pipeline(text, voice=str(voice)) if part.audio is not None]
    if not chunks:
        raise ValueError("Kokoro returned no audio for this line.")
    sf.write(target, torch.cat(chunks).detach().numpy(), 24000)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--voice", required=True)
    parser.add_argument("--text", required=True)
    parser.add_argument("--models", type=Path, required=True, help="Piper model root, Kokoro-82M folder or Chatterbox v3 folder")
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--seed", type=int, default=731, help="Chatterbox performance seed")
    args = parser.parse_args()
    rows = json.loads((CATALOG / "voices.json").read_text("utf8"))
    row = next((v for v in rows if v["id"] == args.voice), None)
    if row is None:
        parser.error("Unknown voice ID. Choose an ID from voices.html.")
    if not args.text.strip():
        parser.error("The line is empty.")
    args.out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=args.out.parent) as tmp:
        dest = Path(tmp) / "line.wav"
        if row["engine"] == "Piper":
            model = row["model"]
            piper_line(load_piper(args.models / model / (model + ".onnx")), args.text, row["speaker"], dest)
        elif row["engine"] == "Kokoro":
            kokoro_line(args.models, row, args.text, dest)
        else:
            os.environ.update(HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1")
            import soundfile as sf
            import torch
            from chatterbox.mtl_tts import ChatterboxMultilingualTTS

            device = "cuda" if torch.cuda.is_available() else "cpu"
            model = ChatterboxMultilingualTTS.from_local(args.models, device=device, t3_model="v3")
            torch.manual_seed(args.seed)
            recording = model.generate(args.text, language_id=row["lang"],
                                       audio_prompt_path=str(ROOT / row["reference"]),
                                       temperature=0.55, cfg_weight=0.0, exaggeration=0.35, repetition_penalty=1.75)
            sf.write(dest, recording.squeeze().detach().cpu().numpy(), model.sr)
        os.replace(dest, args.out)


if __name__ == "__main__":
    main()
