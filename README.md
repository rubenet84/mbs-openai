# Images-Audio-Ollama

Plataforma web full-stack para generación de contenido multimedia mediante inteligencia artificial local.

## 📋 Descripción del Proyecto

**Images-Audio-Ollama** es una aplicación web que integra múltiples servicios de IA para generar imágenes, audio y texto de forma local. El proyecto combina un frontend en Next.js con servicios backend en Python y Ollama, permitiendo:

- 🎨 **Generación de imágenes** mediante Stable Diffusion (ComfyUI)
- 🎤 **Síntesis de voz** con Coqui XTTS v2
- 💬 **Generación de texto/código** via Ollama (Qwen 2.5 Coder)

## 🏗️ Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           FRONTEND (Next.js)                            │
│                              Puerto: 3000                               │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │
           ┌─────────────────────┼─────────────────────┐
           ▼                     ▼                     ▼
    ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
    │  /api/image  │     │ /api/audio/  │     │  /api/text   │
    │              │     │  /generate   │     │              │
    └──────┬───────┘     └──────┬───────┘     └──────┬───────┘
           │                     │                     │
           ▼                     ▼                     ▼
    ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
    │   ComfyUI    │     │  XTTS v2     │     │   Ollama     │
    │  Puerto:8188 │     │  Puerto:8002 │     │ Puerto:11434 │
    └──────────────┘     └──────────────┘     └──────────────┘
```

## 🛠️ Tecnologías

| Capa | Tecnología | Versión |
|------|-------------|---------|
| Framework | Next.js | 16.2.4 |
| UI | React | 19.2.4 |
| Estilos | Tailwind CSS | 4 |
| Lenguaje | TypeScript | 5 |
| TTS | Coqui XTTS v2 | - |
| API Python | FastAPI + Uvicorn | - |
| IA Local | Ollama | - |
| Imagenes | ComfyUI + Stable Diffusion | - |

## 📁 Estructura del Proyecto

```
Images-Audio-Ollama/
├── app/                          # Aplicación Next.js (App Router)
│   ├── api/
│   │   ├── audio/generate/       # Endpoint de generación de audio
│   │   │   └── route.ts
│   │   ├── elevenlabs/          # Endpoints de ElevenLabs
│   │   │   ├── music/           # Generación de música
│   │   │   ├── sound-effects/   # Efectos de sonido
│   │   │   ├── text-audio/      # Texto a audio
│   │   │   └── text-dialogue/   # Diálogos de voz
│   │   ├── image/                 # Endpoint de generación de imágenes
│   │   │   └── route.ts
│   │   ├── n8n/                  # Endpoint de integración n8n
│   │   │   └── route.ts
│   │   └── text/                  # Endpoint de texto/código
│   │       └── route.ts
│   ├── n8n/                      # Página de integración n8n
│   │   └── page.tsx
│   ├── globals.css               # Estilos globales
│   ├── layout.tsx                # Layout principal
│   └── page.tsx                  # Página principal (UI)
├── public/                       # Archivos estáticos
│   └── elevenlabs/               # Almacenamiento de outputs ElevenLabs
│       ├── dialogues/
│       ├── music/
│       ├── sounds/
│       └── text-audio/
├── xtts_server.py                # Servidor FastAPI para TTS
├── next.config.ts                # Configuración de Next.js
├── package.json                  # Dependencias Node.js
├── tsconfig.json                 # Configuración TypeScript
├── postcss.config.mjs            # Configuración PostCSS
├── eslint.config.mjs             # Configuración ESLint
└── requirements.txt              # Dependencias Python
```

## 🚀 Instalación

### Prerrequisitos

- **Node.js** (v18+)
- **Python** (3.10+)
- **Ollama** instalado y ejecutándose
- **ComfyUI** instalado y ejecutándose
- (Opcional) GPU NVIDIA con CUDA para aceleración

### 1. Clonar el repositorio

```bash
git clone https://github.com/rubenet84/Images-Audio-Ollama.git
cd Images-Audio-Ollama
```

### 2. Instalar dependencias Node.js

```bash
npm install
# o con pnpm
pnpm install
```

### 3. Instalar dependencias Python

```bash
pip install -r requirements.txt
```

### 4. Configurar servicios externos

#### Ollama
```bash
# Descargar modelo requerido
ollama pull qwen2.5-coder:7b
```

#### ComfyUI
- Ejecutar ComfyUI en `http://127.0.0.1:8188`
- Asegurarse de tener el modelo **dreamshaper_8.safetensors**
- Tener el upscaler **RealESRGAN_x4plus.pth**

#### XTTS (Opcional - Solo si se usa TTS local)
```bash
python xtts_server.py
```
El servidor arrancará en `http://127.0.0.1:8002`

## ▶️ Ejecución

### Iniciar Next.js (Frontend + API)

```bash
npm run dev
```

La aplicación estará disponible en: `http://localhost:3000`

### Iniciar servidor XTTS (Opcional)

```bash
python xtts_server.py
```

## 📡 Endpoints de la API

### `POST /api/image`

Genera una imagen usando Stable Diffusion via ComfyUI.

**Request:**
```json
{
  "prompt": "Describe una imagen para generar"
}
```

**Response:**
```json
{
  "image": "data:image/png;base64,..."
}
```

### `POST /api/audio/generate`

Genera audio de voz usando XTTS v2.

**Request:**
```json
{
  "text": "Texto para convertir a voz"
}
```

**Response:**
```json
{
  "audio": "data:audio/wav;base64,...",
  "text": "Texto procesado"
}
```

### `GET /api/text`

Genera texto o código usando Ollama.

**Response:**
```json
{
  "text": "Código o texto generado"
}
```

### `POST /api/elevenlabs/music`

Genera música usando ElevenLabs.

### `POST /api/elevenlabs/sound-effects`

Genera efectos de sonido usando ElevenLabs.

### `POST /api/elevenlabs/text-audio`

Convierte texto a audio con voces de ElevenLabs.

### `POST /api/elevenlabs/text-dialogue`

Genera diálogos con voces específicas de ElevenLabs.

### `POST /api/n8n`

Endpoint para integración con n8n (automatización).

## 🔧 Configuración de Puertos

| Servicio | Puerto | URL |
|----------|--------|-----|
| Next.js | 3000 | `http://localhost:3000` |
| Ollama | 11434 | `http://localhost:11434` |
| XTTS | 8002 | `http://127.0.0.1:8002` |
| ComfyUI | 8188 | `http://127.0.0.1:8188` |

## 🎯 Características Principales

### Generación de Imágenes

1. El usuario ingresa un prompt en la interfaz
2. El texto se envía a Ollama para optimización
3. El prompt mejorado se envía a ComfyUI
4. Se genera imagen con **DreamShaper 8**
5. La imagen se upscalea a 4x con **RealESRGAN**
6. Retorna imagen en formato Base64

### Síntesis de Voz

1. El texto se envía a Ollama para mejora de naturalidad
2. El texto procesado se envía al servidor XTTS
3. XTTS genera audio usando el modelo **xtts_v2**
4. Voz por defecto: **Alma María** (español)
5. Audio se convierte a Base64 y se retorna

### Integración con ElevenLabs

El proyecto ahora incluye integración completa con la API de ElevenLabs:

1. **Música** (`/api/elevenlabs/music`): Generación de música mediante IA
2. **Efectos de sonido** (`/api/elevenlabs/sound-effects`): Creación de SFX
3. **Texto a audio** (`/api/elevenlabs/text-audio`): Síntesis de voz avanzada
4. **Diálogos** (`/api/elevenlabs/text-dialogue`): Generación de diálogos con voces múltiples

### Integración con n8n

1. Endpoint `/api/n8n` para automatización de flujos de trabajo
2. Página UI en `/n8n` para gestión de integraciones
3. Soporte para webhooks y automatización de procesos

### Generación de Texto

1. Solicitud GET a `/api/text`
2. Ollama procesa la consulta con el modelo **qwen2.5-coder:7b**
3. Retorna código limpio sin markdown

## 📦 Dependencias Python

```
fastapi
uvicorn
torch
TTS (Coqui)
pydantic
```

## ⚙️ Variables de Entorno

No se requieren variables de entorno explícitas. Los servicios deben estar ejecutándose en los puertos por defecto.

## 🔍 Solución de Problemas

### "Weights only load failed"

El archivo `xtts_server.py` incluye una solución para compatibilidad con PyTorch 2.6+:

```python
import functools
import torch
torch.load = functools.partial(torch.load, weights_only=False)
```

### Servicios no responden

Verificar que todos los servicios estén activos:

```bash
# Verificar Ollama
curl http://localhost:11434/api/tags

# Verificar ComfyUI
curl http://127.0.0.1:8188/system_stats

# Verificar XTTS
curl http://127.0.0.1:8002/docs
```

## 📄 Licencia

MIT License - Ver archivo LICENSE para más detalles.

## 👤 Autor

[rubenet84](https://github.com/rubenet84)

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor, abrir un issue o pull request para sugerencias.

---

*Documentación generada automáticamente - 30 de Abril de 2026*