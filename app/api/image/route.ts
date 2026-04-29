import { NextResponse } from "next/server";

const COMFY_URL = "http://127.0.0.1:8188";

export async function POST(req: Request) {
    try {
        const { prompt } = await req.json();

        // 🧠 1. OLLAMA → mejorar prompt
        const ollamaRes = await fetch("http://localhost:11434/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                model: "qwen2.5-coder:7b",
                stream: false,
                prompt: `
Convierte esto en un prompt de Stable Diffusion optimizado:
${prompt}

Devuelve SOLO el prompt.
                `,
            }),
        });

        const ollamaData = await ollamaRes.json();

        // 🔥 prompt mejorado
        const finalPrompt = `
masterpiece, best quality, ultra detailed, cinematic lighting, highly detailed,
${ollamaData.response}
`;

        // 🎨 2. COMFYUI → workflow HD + upscale x4
        const comfyRes = await fetch(`${COMFY_URL}/prompt`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                prompt: {
                    "1": {
                        class_type: "CheckpointLoaderSimple",
                        inputs: {
                            ckpt_name: "dreamshaper_8.safetensors",
                        },
                    },

                    "2": {
                        class_type: "CLIPTextEncode",
                        inputs: {
                            text: finalPrompt,
                            clip: ["1", 1],
                        },
                    },

                    "3": {
                        class_type: "CLIPTextEncode",
                        inputs: {
                            text: "low quality, blurry, bad anatomy, deformed, extra limbs, watermark, text, artifacts",
                            clip: ["1", 1],
                        },
                    },

                    "4": {
                        class_type: "EmptyLatentImage",
                        inputs: {
                            width: 768,
                            height: 768,
                            batch_size: 1,
                        },
                    },

                    "5": {
                        class_type: "KSampler",
                        inputs: {
                            seed: Math.floor(Math.random() * 1000000000),
                            steps: 30,
                            cfg: 7,
                            sampler_name: "dpmpp_2m",
                            scheduler: "karras",
                            denoise: 1,
                            model: ["1", 0],
                            positive: ["2", 0],
                            negative: ["3", 0],
                            latent_image: ["4", 0],
                        },
                    },

                    "6": {
                        class_type: "VAEDecode",
                        inputs: {
                            samples: ["5", 0],
                            vae: ["1", 2],
                        },
                    },

                    // 🔥 UPSCALE x4
                    "8": {
                        class_type: "UpscaleModelLoader",
                        inputs: {
                            model_name: "RealESRGAN_x4plus.pth"
                        }
                    },

                    "9": {
                        class_type: "ImageUpscaleWithModel",
                        inputs: {
                            image: ["6", 0],
                            upscale_model: ["8", 0]
                        }
                    },

                    // 🔥 GUARDAR FINAL HD
                    "7": {
                        class_type: "SaveImage",
                        inputs: {
                            images: ["9", 0],
                            filename_prefix: "HD"
                        }
                    }
                },
            }),
        });

        const comfyData = await comfyRes.json();
        const promptId = comfyData.prompt_id;

        // ⏳ 3. polling
        let image: string | null = null;

        for (let i = 0; i < 50; i++) {
            await new Promise((r) => setTimeout(r, 1000));

            const historyRes = await fetch(`${COMFY_URL}/history/${promptId}`);
            const history = await historyRes.json();

            const job = history[promptId];
            if (!job || !job.outputs) continue;

            const outputs = job.outputs;

            for (const key of Object.keys(outputs)) {
                const node = outputs[key];

                if (node?.images?.length > 0) {
                    const img = node.images[0];

                    const imgRes = await fetch(
                        `${COMFY_URL}/view?filename=${img.filename}&subfolder=${img.subfolder}&type=${img.type}`
                    );

                    const buffer = await imgRes.arrayBuffer();
                    image = `data:image/png;base64,${Buffer.from(buffer).toString("base64")}`;
                    break;
                }
            }

            if (image) break;
        }

        if (!image) {
            return NextResponse.json({
                error: "No se pudo generar la imagen",
            });
        }

        return NextResponse.json({
            image,
            prompt: finalPrompt,
        });

    } catch (err: any) {
        return NextResponse.json(
            { error: err.message },
            { status: 500 }
        );
    }
}