"use client";

import { useState } from "react";

export default function N8NTestPage() {
    const [prompt, setPrompt] = useState("");
    const [response, setResponse] = useState("");
    const [loading, setLoading] = useState(false);

    const testN8N = async () => {
        if (!prompt) return;
        setLoading(true);
        setResponse("");

        try {
            const res = await fetch("/api/n8n", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ prompt }),
            });

            const json = await res.json();

            const output = json.data?.output || json.data?.text || JSON.stringify(json.data);
            setResponse(output);

        } catch (err) {
            console.error("Error en n8n:", err);
            setResponse("Error al conectar con n8n. Revisa la terminal.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col min-h-screen items-center justify-center bg-white dark:bg-zinc-950 p-6 font-sans">
            <div className="w-full max-w-xl space-y-6">
                <h1 className="text-2xl font-bold text-center">Test de n8n + Gemini</h1>

                <input
                    className="w-full p-4 rounded-xl border border-gray-300 dark:border-gray-700 text-black shadow-sm focus:ring-2 focus:ring-green-500 outline-none"
                    placeholder="Hazle una pregunta a n8n..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                />

                <button
                    onClick={testN8N}
                    disabled={loading}
                    className="w-full h-14 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700 transition disabled:opacity-50"
                >
                    {loading ? "Consultando a n8n..." : "Enviar a n8n"}
                </button>

                {response && (
                    <div className="p-6 bg-zinc-100 dark:bg-zinc-900 rounded-2xl border dark:border-zinc-800 animate-in fade-in slide-in-from-bottom duration-500">
                        <p className="text-xs font-bold text-gray-400 uppercase mb-2">Respuesta del Agente:</p>
                        <p className="text-black dark:text-white whitespace-pre-wrap">{response}</p>
                    </div>
                )}
            </div>
        </div>
    );
}
