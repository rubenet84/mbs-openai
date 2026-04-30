import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

// 1. Forzamos que se ejecute en el entorno de Node.js
export const runtime = "nodejs";

// 2. URL del Webhook de n8n de tu profesor
const N8N_web = "https://rubenet84.app.n8n.cloud/webhook/89cdbb0-bc1d-40f2-b418-5ba09a1f21a1";

export async function POST(request: NextRequest) {
    try {
        // 3. Obtenemos el prompt enviado desde el frontend
        const { prompt } = await request.json();

        if (!prompt) {
            return NextResponse.json({ error: "El prompt es obligatorio" }, { status: 400 });
        }

        // 4. Enviamos los datos a n8n usando axios
        const response = await axios.post(N8N_web, { prompt });

        // 5. Devolvemos la respuesta de n8n al frontend
        // Importante: devolvemos un objeto 'data' para que coincida con el page.tsx
        return NextResponse.json({ data: response.data });

    } catch (error: any) {
        console.error("Error en la ruta de n8n:", error.message);

        // 6. Si n8n falla, devolvemos el error al frontend sin romper la app
        return NextResponse.json(
            { error: error.message || "Error interno del servidor" },
            { status: 500 }
        );
    }
}
