import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { text } = await req.json();

        // 🧠 1. Mejorar texto con Ollama (Prompt optimizado para evitar "coletillas")
        const ollamaRes = await fetch("http://localhost:11434/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: "qwen2.5-coder:7b",
                stream: false,
                prompt: `### INSTRUCCIÓN:
Reescribe el siguiente mensaje para que suene natural, fluido y humano al ser leído por un locutor. 
REGLA CRÍTICA: Responde ÚNICAMENTE con el texto corregido. No incluyas explicaciones, notas, ni repitas la instrucción.

### TEXTO A PROCESAR:
"${text}"

### RESPUESTA:`.trim(),
            }),
        });

        const ollamaData = await ollamaRes.json();
        // Limpiamos posibles comillas que a veces añade la IA al responder
        let finalText = ollamaData.response?.replace(/^["']|["']$/g, '').trim() || text;

        // 🎤 2. Enviar directamente al servidor XTTS (FastAPI en puerto 8002)
        const pythonRes = await fetch("http://127.0.0.1:8002/tts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: finalText }),
        });

        if (!pythonRes.ok) {
            throw new Error("El servidor de XTTS no responde. Asegúrate de que xtts_server.py esté activo.");
        }

        const pythonData = await pythonRes.json();

        // 🚀 3. Respuesta final al Frontend
        return NextResponse.json({
            audio: pythonData.audio,
            text: finalText,
        });

    } catch (err: any) {
        console.error("Error en el servidor de audio:", err);
        return NextResponse.json(
            { error: err.message },
            { status: 500 }
        );
    }
}