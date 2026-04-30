import { NextRequest, NextResponse } from "next/server";
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';
import { writeFile } from 'fs/promises';
import path from 'path';

export async function GET(request: NextRequest) {
    try {

        const VOICE_ID = 'hpp4J3VqNfWAUOO0d1Us'; // Reemplaza con tu ID de voz específico
        const VOICE_ID_2 = 'CwhRBWXzGAHq8TQ4Fs17';

        // Inicializamos el cliente. Buscará automáticamente ELEVENLABS_API_KEY en .env.local
        const elevenlabs = new ElevenLabsClient();

        const audio = await elevenlabs.textToDialogue.convert({
            inputs: [
                {
                    "text": "[cheerfully] ¡Oye! ¿Has visto cómo la IA nos está ayudando a programar más rápido?",
                    "voiceId": VOICE_ID
                },
                {
                    "text": "[thoughtfully] Es increíble... aunque a veces me da un poco de miedo que nos volvamos perezosos.",
                    "voiceId": VOICE_ID_2
                },
                {
                    "text": "[excitedly] ¡Para nada! Ahora podemos centrarnos en la arquitectura y dejar que ella escriba el código repetitivo.",
                    "voiceId": VOICE_ID
                },
                {
                    "text": "[stuttering] Bueno... supongo que tienes razón, solo hay que saber usarla bien.",
                    "voiceId": VOICE_ID_2
                }
            ]
        });
        // Lógica para convertir el audio recibido en un Buffer de Node.js
        let audioBuffer: Buffer;

        if (audio instanceof Uint8Array) {
            audioBuffer = Buffer.from(audio);
        } else if (audio instanceof ArrayBuffer) {
            audioBuffer = Buffer.from(new Uint8Array(audio));
        } else if (typeof audio === 'string') {
            audioBuffer = Buffer.from(audio, 'binary');
        } else if (audio && typeof (audio as any).getReader === 'function') {
            // Si es un ReadableStream (común en respuestas de red modernas)
            const reader = (audio as any).getReader();
            let chunks: number[] = [];
            let done = false;

            while (!done) {
                const { value, done: doneReading } = await reader.read();
                if (value) {
                    chunks.push(...Array.from(value as Uint8Array));
                }
                done = doneReading;
            }
            audioBuffer = Buffer.from(chunks);
        } else {
            throw new Error('Formato de audio no soportado');
        }

        // Generar una ruta y nombre de archivo único usando la fecha actual
        // Reemplazamos : y . para que Windows no dé problemas con el nombre del archivo
        const fileName = `audio_${new Date().toISOString().replace(/[:.]/g, '_')}.mp3`;
        const audioPath = path.join(process.cwd(), 'public', 'elevenlabs', 'dialogues', fileName);

        // Guardamos el archivo físicamente en la carpeta public/elevenlabs/
        await writeFile(audioPath, audioBuffer);

        // Devolvemos la ruta relativa para que el navegador pueda acceder al archivo
        return NextResponse.json({ 
            path: `/elevenlabs/${path.basename(audioPath)}` 
        });

    } catch (error: any) {
        console.error("Error en la ruta de ElevenLabs:", error);
        return NextResponse.json(
            { error: "Error al generar el audio", details: error.message },
            { status: 500 }
        );
    }
}