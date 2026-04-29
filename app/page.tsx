"use client";

import { useState } from "react";
import Image from "next/image";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [image, setImage] = useState("");
  const [audio, setAudio] = useState("");
  const [text, setText] = useState("");

  const [loadingImage, setLoadingImage] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(false);

  // 🖼️ GENERAR IMAGEN (ComfyUI)
  const generateImage = async () => {
    if (!prompt) return;
    setLoadingImage(true);
    setImage(""); // Limpiamos la imagen anterior para mostrar la carga

    try {
      const res = await fetch("/api/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();
      if (data.image) {
        setImage(data.image);
      }
    } catch (err) {
      console.error("Error imagen:", err);
    } finally {
      setLoadingImage(false);
    }
  };

  // 🎤 GENERAR AUDIO (XTTS + Ollama)
  const generateAudio = async () => {
    if (!prompt) return;
    setLoadingAudio(true);
    setAudio("");
    setText("");

    try {
      const res = await fetch("/api/audio/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: prompt }),
      });

      const data = await res.json();
      setAudio(data.audio);
      setText(data.text);
    } catch (err) {
      console.error("Error audio:", err);
    } finally {
      setLoadingAudio(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black p-6">
      <main className="flex flex-col w-full max-w-2xl gap-6 items-center">

        <Image
          className="dark:invert"
          src="/next.svg"
          alt="logo"
          width={120}
          height={30}
        />

        {/* BARRA DE ENTRADA */}
        <input
          className="w-full p-4 rounded-xl border border-gray-300 dark:border-gray-700 text-black shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
          placeholder="Describe imagen o texto para voz..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />

        {/* BOTONES */}
        <div className="flex gap-4 w-full">
          <button
            onClick={generateImage}
            disabled={loadingImage}
            className="w-1/2 h-14 rounded-xl bg-black text-white font-bold hover:bg-zinc-800 transition disabled:opacity-50"
          >
            {loadingImage ? "Generando..." : "Imagen"}
          </button>

          <button
            onClick={generateAudio}
            disabled={loadingAudio}
            className="w-1/2 h-14 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loadingAudio ? "Generando..." : "Audio"}
          </button>
        </div>

        {/* CONTENEDOR DE RESULTADOS */}
        <div className="w-full flex flex-col gap-6">

          {/* RESULTADO DE IMAGEN */}
          {image && (
            <div className="flex flex-col items-center animate-in fade-in duration-700">
              <p className="text-xs font-bold text-gray-400 uppercase mb-2">Resultado Visual</p>
              <img
                src={image}
                alt="generated"
                className="rounded-2xl shadow-2xl max-w-full h-auto border-4 border-white dark:border-zinc-800"
              />
            </div>
          )}

          {/* RESULTADO DE AUDIO */}
          {audio && (
            <div className="p-6 bg-white dark:bg-zinc-900 rounded-2xl shadow-md border dark:border-zinc-800 flex flex-col gap-4 animate-in slide-in-from-bottom duration-500">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase mb-1">Locución Generada</p>
                <p className="text-black dark:text-white italic">"{text}"</p>
              </div>

              <audio controls src={audio} className="w-full h-10">
                Tu navegador no soporta audio.
              </audio>

              <a
                href={audio}
                download={`audio-${Date.now()}.wav`}
                className="flex items-center justify-center gap-2 w-full py-3 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 font-bold rounded-xl transition-all border dark:border-zinc-700"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" />
                </svg>
                Guardar archivo .wav
              </a>
            </div>
          )}
        </div>

      </main>
    </div>
  );
}