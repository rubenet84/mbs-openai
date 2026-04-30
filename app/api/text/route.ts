import { NextRequest, NextResponse } from "next/server";
import { OpenAI } from "openai";

function cleanCode(raw: string): string {
    return raw
        .replace(/```[\w]*\n?/g, "")
        .replace(/```/g, "")
        .trim();
}

export async function GET(request: NextRequest) {
    try {
        const client = new OpenAI({
            baseURL: "http://localhost:11434/v1",
            apiKey: "ollama"
        });

        const response = await client.chat.completions.create({
            model: "qwen2.5-coder:7b",
            temperature: 0,
            max_tokens: 200,
            messages: [
                {
                    role: "system",
                    content: "Devuelve SOLO código limpio sin markdown ni explicaciones."
                },
                {
                    role: "user",
                    content: "Función en TypeScript para validar emails"
                }
            ]
        });

        const raw = response.choices[0].message.content || "";
        const cleaned = cleanCode(raw);

        return NextResponse.json({ text: cleaned });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

