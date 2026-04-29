import torch
import functools
import base64
import os

# 🛡️ SOLUCIÓN PARA PYTORCH 2.6+: 
# Forzamos el modo de carga compatible para evitar errores de seguridad "Weights only load failed"
torch.load = functools.partial(torch.load, weights_only=False)

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from TTS.api import TTS

app = FastAPI()

# ⚙️ CONFIGURACIÓN INICIAL
# Comprobamos si hay GPU (NVIDIA) disponible
use_gpu = torch.cuda.is_available()
print(f"\n" + "="*40)
print(f"--- INICIANDO SERVIDOR XTTS v2 ---")
print(f"--- DISPOSITIVO: {'GPU (CUDA)' if use_gpu else 'CPU'} ---")
print("="*40 + "\n")

# 🧠 CARGA DEL MODELO
# Cargamos el modelo una sola vez al iniciar el servidor
try:
    # Si tienes GPU, intentará usarla. Si falla, pasará automáticamente a CPU.
    tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2", gpu=use_gpu)
    print("\n✅ MODELO CARGADO CORRECTAMENTE\n")
except Exception as e:
    print(f"\n❌ ERROR CRÍTICO CARGANDO MODELO: {e}")
    print("Reintentando en modo CPU por seguridad...")
    tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2", gpu=False)

class AudioRequest(BaseModel):
    text: str

@app.post("/tts")
def generate_tts(req: AudioRequest):
    try:
        output_file = "output.wav"
        
        print(f"🎙️ Generando voz para: '{req.text[:30]}...'")

        # 🗣️ Generación del archivo de audio
        # Usamos 'es' para español y una voz femenina predeterminada
        tts.tts_to_file(
            text=req.text,
            file_path=output_file,
            language="es",
            speaker="Ana Florence"
        )

        # 📄 Conversión a Base64 para enviarlo por la API
        if os.path.exists(output_file):
            with open(output_file, "rb") as f:
                audio_base64 = base64.b64encode(f.read()).decode("utf-8")
            
            print("✅ Audio generado y enviado.")
            return {
                "audio": f"data:audio/wav;base64,{audio_base64}",
                "text": req.text
            }
        else:
            raise Exception("El archivo de salida no se creó correctamente.")

    except Exception as e:
        print(f"❌ Error en la generación: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    # Puerto 8002 para conectar con tu route.ts de Next.js
    uvicorn.run(app, host="127.0.0.1", port=8002)