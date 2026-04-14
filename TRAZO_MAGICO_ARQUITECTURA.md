# Arquitectura Técnica: Trazo Mágico 📚✨

## Visión General

**Trazo Mágico** es una plataforma educativa que convierte dibujos infantiles en historias formativas. Reutiliza el sistema de captura de tinta (ink strokes) del repositorio actual y lo adapta a un pipeline educativo:

```
Niño dibuja → Captura trazos → Conversión a imagen → 
Envío a GPT-4o → Análisis + Generación narrativa → 
Renderización story-book → Presentación interactiva
```

**Edades objetivo:** 4-12 años  
**Modos de historia:** Ciencia, Historia, Valores  
**Stack:** React + TypeScript + Vite + OpenRouter (GPT-4o/Gemini)

---

## 1. IDENTIFICACIÓN DE COMPONENTES EXISTENTES

### 1.1 Captura de Trazos (Ink Stroke Pipeline)

**Archivos clave:**
- `src/input/StrokeBuilder.ts` — Acumula eventos de pointer en objetos `Stroke`
- `src/canvas/InkCanvas.tsx` — Lienzo principal, maneja pen/eraser/pan/select
- `src/types/brush.ts` — Define `Stroke`, `Brush`, datos ARGB

**Flujo actual:**
```
pointer-events (InkCanvas) 
  → StrokeBuilder.addPoint() 
  → Stroke { inputs, brush } 
  → finishedStrokesRef 
  → 650ms debounce 
  → processStrokes()
```

**Para Trazo Mágico:**
- ✅ Reutilizar `StrokeBuilder` (sin cambios)
- ✅ Reutilizar captura en `InkCanvas` (desactivar herramientas innecesarias)
- ⚠️ **Modificar:** Exportar canvas a imagen (PNG/JPEG) después de la captura

### 1.2 Renderización y Compositing

**Archivos clave:**
- `src/canvas/StrokeRenderer.ts` — Renderiza trazos individuales al canvas
- `src/services/compositing.ts` — Mezcla de canvas y captura de imágenes
- `src/canvas/ViewportManager.ts` — Pan/zoom (no necesario en versión infantil)

**Para Trazo Mágico:**
- ✅ Usar `StrokeRenderer.renderStrokes()` para visualizar en tiempo real
- ✅ Usar `compositing.ts` para exportar canvas como DataURL (PNG base64)
- ⚠️ **Simplificar:** Viewport fijo (sin pan/zoom para evitar confusión)

### 1.3 Integración con Modelos de IA

**Archivos clave:**
- `src/ai/OpenRouterService.ts` — Cliente para GPT-4o, Gemini vía OpenRouter
- `src/services/GeminiImageService.ts` — Generación de imágenes (foto a imagen)
- `src/recognition/RecognitionService.ts` — Reconocimiento de escritura (descarte local)

**Para Trazo Mágico:**
- ✅ **Reutilizar:** `OpenRouterService.chatCompletion()` con vision
- ✅ **Modificar:** Prompt system para narrativa educativa
- ❌ **Descartar:** `RecognitionService` (no necesita OCR)
- ❌ **Descartar:** Generación de imágenes (usar solo visión)

### 1.4 Gestión de Estado

**Archivos clave:**
- `src/state/useUndoRedo.ts` — Undo/redo con historial
- `src/App.tsx` — Orquestación principal, procesamiento de trazos

**Para Trazo Mágico:**
- ✅ **Reutilizar:** `useUndoRedo` para historial de dibujos
- ⚠️ **Simplificar:** Reducir opciones de herramientas, colores constantes
- ⚠️ **Extender:** Agregar estado para modo educativo (modoMágico)

---

## 2. REFACTORIZACIÓN DE UI

### 2.1 Barra de Herramientas Simplificada

**Objetivo:** Interfaz infantil, sin opciones abrumadoras.

**Cambios en `App.tsx`:**

```typescript
// Paleta de colores primarios (4 colores)
const TRAZO_MAGICO_COLORS = {
  rojo: '#FF5252',      // RGB(255, 82, 82)
  azul: '#2196F3',      // RGB(33, 150, 243)
  amarillo: '#FFD600',  // RGB(255, 214, 0)
  verde: '#4CAF50',     // RGB(76, 175, 80)
} as const;
type TrazoColor = keyof typeof TRAZO_MAGICO_COLORS;

// Grosores predefinidos (pequeño, mediano, grande)
const TRAZO_MAGICO_SIZES = [2, 4, 8] as const;

// NUEVOS tipos
export type ModoMagico = 'ciencia' | 'historia' | 'valores';

interface TrazoMagicoUIState {
  currentColor: TrazoColor;
  currentSize: typeof TRAZO_MAGICO_SIZES[number];
  modoMagico: ModoMagico;
  showStoryUI: boolean;        // Mostrar story-book vs canvas
  isProcessing: boolean;       // Enviando a IA
  generatedStory: StoryJSON | null;
}
```

**Nuevos componentes UI:**

### 2.1.1 `TrazoMagicoToolbar.tsx`

```tsx
import React from 'react';
import './TrazoMagicoToolbar.css';

export interface TrazoMagicoToolbarProps {
  currentColor: TrazoColor;
  onColorChange: (color: TrazoColor) => void;
  currentSize: number;
  onSizeChange: (size: number) => void;
  modoMagico: ModoMagico;
  onModoChange: (modo: ModoMagico) => void;
  canUndo: boolean;
  onUndo: () => void;
  isProcessing: boolean;
  onMagicize: () => void;
  onNewDrawing: () => void;
}

export function TrazoMagicoToolbar({
  currentColor,
  onColorChange,
  currentSize,
  onSizeChange,
  modoMagico,
  onModoChange,
  canUndo,
  onUndo,
  isProcessing,
  onMagicize,
  onNewDrawing,
}: TrazoMagicoToolbarProps) {
  return (
    <div className="trazo-toolbar">
      {/* Zona de colores */}
      <div className="color-selector">
        {Object.entries(TRAZO_MAGICO_COLORS).map(([key, hex]) => (
          <button
            key={key}
            className={`color-btn ${currentColor === key ? 'active' : ''}`}
            style={{ backgroundColor: hex }}
            onClick={() => onColorChange(key as TrazoColor)}
            aria-label={`Color ${key}`}
          />
        ))}
      </div>

      {/* Zona de grosores */}
      <div className="size-selector">
        {TRAZO_MAGICO_SIZES.map((size) => (
          <button
            key={size}
            className={`size-btn ${currentSize === size ? 'active' : ''}`}
            onClick={() => onSizeChange(size)}
            title={`Grosor: ${size}px`}
          >
            <div style={{
              width: size * 3,
              height: size * 3,
              borderRadius: '50%',
              backgroundColor: '#333',
            }} />
          </button>
        ))}
      </div>

      {/* Zona de modos educativos */}
      <div className="modo-selector">
        <label>Elige tu modo:</label>
        {(['ciencia', 'historia', 'valores'] as const).map((modo) => (
          <button
            key={modo}
            className={`modo-btn ${modoMagico === modo ? 'active' : ''}`}
            onClick={() => onModoChange(modo)}
          >
            {modo === 'ciencia' && '🔬 Ciencia'}
            {modo === 'historia' && '📖 Historia'}
            {modo === 'valores' && '💖 Valores'}
          </button>
        ))}
      </div>

      {/* Botones de acción */}
      <div className="action-buttons">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="btn-secondary"
        >
          ↶ Deshacer
        </button>
        <button
          onClick={onMagicize}
          disabled={isProcessing}
          className="btn-primary"
        >
          {isProcessing ? '✨ Creando historia...' : '✨ ¡Hacer Magia!'}
        </button>
        <button
          onClick={onNewDrawing}
          className="btn-secondary"
        >
          📄 Nuevo Dibujo
        </button>
      </div>
    </div>
  );
}
```

### 2.1.2 CSS Simplificado (`TrazoMagicoToolbar.css`)

```css
.trazo-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  align-items: center;
}

.color-selector,
.size-selector,
.modo-selector,
.action-buttons {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.modo-selector label {
  font-weight: bold;
  color: white;
  margin-right: 0.5rem;
}

.color-btn,
.size-btn,
.modo-btn {
  padding: 0.75rem 1rem;
  border: 3px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;
  transition: all 0.2s ease;
  font-size: 0.9rem;
}

.color-btn {
  width: 50px;
  height: 50px;
  border-radius: 50%;
}

.color-btn.active {
  border-color: white;
  transform: scale(1.15);
  box-shadow: 0 0 12px rgba(0, 0, 0, 0.3);
}

.size-btn {
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
}

.size-btn.active {
  border-color: #333;
  box-shadow: inset 0 0 8px rgba(0, 0, 0, 0.2);
}

.modo-btn {
  background: rgba(255, 255, 255, 0.9);
  color: #333;
  font-size: 0.85rem;
}

.modo-btn.active {
  background: white;
  border-color: #FFD600;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.btn-primary,
.btn-secondary {
  padding: 0.9rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.2s ease;
}

.btn-primary {
  background: #FFD600;
  color: #333;
}

.btn-primary:hover:not(:disabled) {
  transform: scale(1.05);
  box-shadow: 0 6px 16px rgba(255, 214, 0, 0.4);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.9);
  color: #333;
}

.btn-secondary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
```

### 2.2 Estructura Simplificada de App.tsx

**Pseudocódigo de cambios:**

```typescript
function TrazoMagicoApp() {
  // Estado UI simplificado
  const [uiState, setUIState] = useState<TrazoMagicoUIState>({
    currentColor: 'rojo',
    currentSize: 4,
    modoMagico: 'ciencia',
    showStoryUI: false,
    isProcessing: false,
    generatedStory: null,
  });

  // Nota de dibujos (historial)
  const { current: currentNote, set: setCurrentNote, undo, canUndo } = useUndoRedo(createEmptyNote());

  // Convertir HTML5 canvas a imagen
  const exportCanvasAsImage = useCallback(async (canvas: HTMLCanvasElement): Promise<string> => {
    return canvas.toDataURL('image/png');
  }, []);

  // Crear historia magica vía IA
  const createMagicStory = useCallback(async (imageDataUrl: string) => {
    setUIState(prev => ({ ...prev, isProcessing: true }));
    try {
      // Ver sección 3: Lógica de Prompting
      const story = await generateMagicStory(
        imageDataUrl,
        uiState.modoMagico
      );
      setUIState(prev => ({
        ...prev,
        generatedStory: story,
        showStoryUI: true,
        isProcessing: false,
      }));
    } catch (error) {
      console.error('Error creating story:', error);
      setUIState(prev => ({ ...prev, isProcessing: false }));
      // Mostrar toast de error
    }
  }, [uiState.modoMagico]);

  return (
    <div className="trazo-magico-app">
      {!uiState.showStoryUI ? (
        <>
          <TrazoMagicoToolbar
            currentColor={uiState.currentColor}
            onColorChange={(color) => setUIState(prev => ({ ...prev, currentColor: color }))}
            currentSize={uiState.currentSize}
            onSizeChange={(size) => setUIState(prev => ({ ...prev, currentSize: size }))}
            modoMagico={uiState.modoMagico}
            onModoChange={(modo) => setUIState(prev => ({ ...prev, modoMagico: modo }))}
            canUndo={canUndo}
            onUndo={undo}
            isProcessing={uiState.isProcessing}
            onMagicize={() => createMagicStory(/* canvas image data */)}
            onNewDrawing={() => {
              setCurrentNote(createEmptyNote());
              setUIState(prev => ({ ...prev, showStoryUI: false, generatedStory: null }));
            }}
          />

          <InkCanvas
            noteElements={currentNote}
            currentTool="pen"
            brushColor={TRAZO_MAGICO_COLORS[uiState.currentColor]}
            brushSize={uiState.currentSize}
            onStrokeComplete={(stroke) => { /* actualizar currentNote */ }}
          />
        </>
      ) : (
        <StoryBookViewer
          story={uiState.generatedStory!}
          onBack={() => setUIState(prev => ({
            ...prev,
            showStoryUI: false,
            generatedStory: null,
          }))}
        />
      )}
    </div>
  );
}
```

---

## 3. LÓGICA DE PROMPTING (Vision API + Narrativa Educativa)

### 3.1 Tipos de Datos para la Respuesta de IA

```typescript
// src/services/MagicStoryService.ts

export interface StoryCharacter {
  name: string;
  description: string;
  role: 'protagonist' | 'antagonist' | 'helper' | 'mentor';
  lesson?: string;
}

export interface StoryScene {
  sequenceNumber: number;
  title: string;
  description: string;
  dialogue?: Array<{
    character: string;
    text: string;
  }>;
  moralLesson?: string;
  educationalConcept?: string;
}

export interface StoryJSON {
  title: string;
  theme: 'ciencia' | 'historia' | 'valores';
  detectedElements: string[];  // Lo que reconoció del dibujo
  characters: StoryCharacter[];
  scenes: StoryScene[];
  conclusion: string;
  funFact?: string;             // Dato curioso educativo
  vocabulary?: Array<{
    word: string;
    definition: string;
  }>;
  ageRecommendation: '4-6' | '6-9' | '9-12';
}
```

### 3.2 Servicio de Generación (Sistema de Prompting)

```typescript
// src/services/MagicStoryService.ts

import { chatCompletionJSON } from '../ai/OpenRouterService';
import type { ChatMessage, JsonSchema } from '../ai/OpenRouterService';

const STORY_JSON_SCHEMA: JsonSchema = {
  name: 'MagicStory',
  strict: true,
  schema: {
    type: 'object',
    properties: {
      title: { type: 'string' },
      theme: {
        type: 'string',
        enum: ['ciencia', 'historia', 'valores'],
      },
      detectedElements: {
        type: 'array',
        items: { type: 'string' },
      },
      characters: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            description: { type: 'string' },
            role: {
              type: 'string',
              enum: ['protagonist', 'antagonist', 'helper', 'mentor'],
            },
            lesson: { type: 'string' },
          },
          required: ['name', 'description', 'role'],
        },
      },
      scenes: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            sequenceNumber: { type: 'number' },
            title: { type: 'string' },
            description: { type: 'string' },
            dialogue: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  character: { type: 'string' },
                  text: { type: 'string' },
                },
                required: ['character', 'text'],
              },
            },
            moralLesson: { type: 'string' },
            educationalConcept: { type: 'string' },
          },
          required: ['sequenceNumber', 'title', 'description'],
        },
      },
      conclusion: { type: 'string' },
      funFact: { type: 'string' },
      vocabulary: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            word: { type: 'string' },
            definition: { type: 'string' },
          },
          required: ['word', 'definition'],
        },
      },
      ageRecommendation: {
        type: 'string',
        enum: ['4-6', '6-9', '9-12'],
      },
    },
    required: [
      'title',
      'theme',
      'detectedElements',
      'characters',
      'scenes',
      'conclusion',
      'ageRecommendation',
    ],
  },
};

export async function generateMagicStory(
  imageDataUrl: string,
  modoMagico: 'ciencia' | 'historia' | 'valores'
): Promise<StoryJSON> {
  // Instruir al modelo según el modo
  const modeInstructions: Record<typeof modoMagico, string> = {
    ciencia: `
      Interpreta el dibujo como un escenario científico.
      Incluye conceptos de física, biología, astronomía o tecnología.
      Las lecciones deben ser precisas científicamente pero accesibles para niños.
      En cada escena, introduce un concepto STEM.
    `,
    historia: `
      Transforma el dibujo en un evento histórico o cultural.
      Incluye personajes históricos reales o ficticios inspirados en la historia.
      Las lecciones deben enseñar sobre geografía, culturas o eventos históricos.
      Mantén la escala temporal consistente (antigua, medieval, moderna, etc.).
    `,
    valores: `
      Crea una fábula que enseñe un valor universal: amistad, honestidad, coraje, etc.
      Los personajes deben enfrentar dilemas morales apropiados para el rango de edad.
      La conclusión debe ser un aprendizaje claro sobre el valor.
      Incluye emojis y lenguaje amigable para niños.
    `,
  };

  const systemPrompt = `
    Eres un narrador de historias especializado en educación infantil.
    Tu tarea es transformar dibujos en historias educativas y atractivas.

    RESTRICCIONES CRÍTICAS:
    1. Contenido SEGURO: Nada violento, oscuro o asustante
    2. Lenguaje: Simple, positivo, con emojis para mayor diversión
    3. Longitud: Historias de 4-5 escenas, fáciles de leer en 5-10 minutos
    4. Inclusión: Personajes diversos, representación cultural
    5. Edad objetivo: Detecto la edad de interés según complejidad del dibujo
    
    ${modeInstructions[modoMagico]}

    Responde SIEMPRE en JSON válido según la estructura proporcionada.
  `;

  const userPrompt = `
    Aquí está el dibujo que necesito convertir en una historia (${modoMagico}):
    
    El dibujo muestra: [analiza la imagen]
    
    Crea una historia educativa que:
    - Sea recomendada para niños de 4-12 años
    - Incluya personajes con lecciones claras
    - Tenga 4-5 escenas narrativas
    - Enseñe algo relevante al modo (${modoMagico})
    - Sea positiva y segura
    
    Genera el JSON de la historia.
  `;

  const messages: ChatMessage[] = [
    {
      role: 'system',
      content: systemPrompt,
    },
    {
      role: 'user',
      content: [
        {
          type: 'text',
          text: userPrompt,
        },
        {
          type: 'image_url',
          image_url: {
            url: imageDataUrl,
          },
        },
      ],
    },
  ];

  const story = await chatCompletionJSON<StoryJSON>(messages, {
    model: 'openai/gpt-4o-vision',  // O 'google/gemini-2.0-flash-vision'
    responseFormat: {
      type: 'json_schema',
      jsonSchema: STORY_JSON_SCHEMA,
    },
    maxTokens: 2000,
    temperature: 0.8,  // Algo creativo pero consistente
  });

  return story;
}
```

### 3.3 Integración en App.tsx

```typescript
// En TrazoMagicoApp: cuando usuario presiona "¡Hacer Magia!"

const handleMagicize = useCallback(async () => {
  // 1. Obtener referencia del canvas desde InkCanvas
  const canvasRef = /*ref desde InkCanvas*/;
  if (!canvasRef.current) return;

  // 2. Exportar como imagen PNG base64
  const imageDataUrl = canvasRef.current.toDataURL('image/png');

  // 3. Enviar a OpenRouter con prompt educativo
  const story = await generateMagicStory(imageDataUrl, uiState.modoMagico);

  // 4. Guardar en estado y mostrar story UI
  setUIState(prev => ({
    ...prev,
    generatedStory: story,
    showStoryUI: true,
  }));
}, [uiState.modoMagico]);
```

---

## 4. FLUJO DE RESPUESTA Y RENDERIZACIÓN

### 4.1 Arquitectura: De Canvas a Story

```
┌─────────────────┐
│   Niño dibuja   │
└────────┬────────┘
         │ Strokes + eventos pointer
         ▼
┌──────────────────────┐
│   InkCanvas          │
│  - Captura trazos    │
│  - Renderiza en vivo │
└────────┬─────────────┘
         │ onClick "¡Hacer Magia!"
         ▼
┌──────────────────────────────┐
│  exportCanvasAsImage()       │
│  canvas.toDataURL('image/png')
└────────┬─────────────────────┘
         │ imageDataUrl (base64)
         ▼
┌────────────────────────────────────┐
│  generateMagicStory()              │
│  - Envía imagen + prompt           │
│  - OpenRouter → GPT-4o vision      │
│  - Recibe JSON structure           │
└────────┬─────────────────────────────┘
         │ StoryJSON
         ▼
┌────────────────────────────────────┐
│  StoryBookViewer (Nuevo componente)│
│  - Renderiza escenas              │
│  - Animaciones y transiciones     │
│  - Interactividad (botones, audio)│
└────────────────────────────────────┘
```

### 4.2 Componente StoryBookViewer.tsx

```tsx
// src/components/storybook/StoryBookViewer.tsx

import React, { useState } from 'react';
import type { StoryJSON, StoryScene } from '../../services/MagicStoryService';
import { StorySceneRenderer } from './StorySceneRenderer';
import { StoryCharacterGallery } from './StoryCharacterGallery';
import './StoryBookViewer.css';

export interface StoryBookViewerProps {
  story: StoryJSON;
  onBack: () => void;
}

export function StoryBookViewer({ story, onBack }: StoryBookViewerProps) {
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [showCharacters, setShowCharacters] = useState(false);
  const [showVocabulary, setShowVocabulary] = useState(false);

  const currentScene = story.scenes[currentSceneIndex];
  const isLastScene = currentSceneIndex === story.scenes.length - 1;

  const handleNext = () => {
    if (!isLastScene) {
      setCurrentSceneIndex(p => p + 1);
    }
  };

  const handlePrevious = () => {
    if (currentSceneIndex > 0) {
      setCurrentSceneIndex(p => p - 1);
    }
  };

  return (
    <div className="storybook-container">
      {/* Encabezado */}
      <header className="storybook-header">
        <button onClick={onBack} className="btn-back">
          ← Volver al lienzo
        </button>
        <h1>{story.title}</h1>
        <span className="theme-badge">{story.theme}</span>
      </header>

      {/* Área principal */}
      <main className="storybook-main">
        {showCharacters ? (
          <StoryCharacterGallery
            characters={story.characters}
            onClose={() => setShowCharacters(false)}
          />
        ) : showVocabulary ? (
          <VocabularyPanel
            vocabulary={story.vocabulary || []}
            onClose={() => setShowVocabulary(false)}
          />
        ) : (
          <>
            {/* Escena actual */}
            <StorySceneRenderer scene={currentScene} />

            {/* Elementos detectados */}
            <div className="detected-elements">
              <strong>Detecté en tu dibujo:</strong>
              {story.detectedElements.map((el, i) => (
                <span key={i} className="element-tag">{el}</span>
              ))}
            </div>
          </>
        )}
      </main>

      {/* Pie: controles de navegación */}
      <footer className="storybook-footer">
        <button
          onClick={handlePrevious}
          disabled={currentSceneIndex === 0}
          className="btn-nav"
        >
          ← Anterior
        </button>

        <div className="scene-indicator">
          Escena {currentSceneIndex + 1} de {story.scenes.length}
        </div>

        <button
          onClick={handleNext}
          disabled={isLastScene}
          className="btn-nav"
        >
          Siguiente →
        </button>
      </footer>

      {/* Barra lateral: opciones */}
      <aside className="storybook-sidebar">
        <button
          onClick={() => setShowCharacters(!showCharacters)}
          className={showCharacters ? 'active' : ''}
        >
          👥 Personajes
        </button>
        <button
          onClick={() => setShowVocabulary(!showVocabulary)}
          className={showVocabulary ? 'active' : ''}
        >
          📚 Palabras
        </button>
        {story.funFact && (
          <div className="fun-fact">
            <strong>💡 ¿Sabías?</strong>
            <p>{story.funFact}</p>
          </div>
        )}
      </aside>

      {/* Conclusión (mostrada en última escena) */}
      {isLastScene && (
        <section className="story-conclusion">
          <h2>Fin de la historia</h2>
          <p>{story.conclusion}</p>
          <p className="moral">
            <strong>Lo que aprendimos:</strong>{' '}
            {currentScene.moralLesson}
          </p>
        </section>
      )}
    </div>
  );
}
```

### 4.3 Sub-componentes de Renderización

#### StorySceneRenderer.tsx

```tsx
import React, { useEffect, useState } from 'react';
import type { StoryScene } from '../../services/MagicStoryService';
import './StorySceneRenderer.css';

export interface StorySceneRendererProps {
  scene: StoryScene;
}

export function StorySceneRenderer({ scene }: StorySceneRendererProps) {
  const [showText, setShowText] = useState(false);

  useEffect(() => {
    // Animación: mostrar texto con delay
    const timer = setTimeout(() => setShowText(true), 300);
    return () => clearTimeout(timer);
  }, [scene.sequenceNumber]);

  return (
    <div className="scene-container animate-fade-in">
      {/* Título de la escena */}
      <h2 className="scene-title">{scene.title}</h2>

      {/* Descripción narrativa */}
      <div className={`scene-description ${showText ? 'visible' : ''}`}>
        <p>{scene.description}</p>
      </div>

      {/* Diálogos de personajes */}
      {scene.dialogue && scene.dialogue.length > 0 && (
        <div className="dialogue-section">
          {scene.dialogue.map((line, idx) => (
            <div key={idx} className={`dialogue-bubble character-${line.character.toLowerCase()}`}>
              <strong>{line.character}:</strong>
              <p>{line.text}</p>
            </div>
          ))}
        </div>
      )}

      {/* Concepto educativo (badge) */}
      {scene.educationalConcept && (
        <div className="educational-badge">
          📌 <span>{scene.educationalConcept}</span>
        </div>
      )}

      {/* Lección moral (si la hay) */}
      {scene.moralLesson && (
        <div className="moral-lesson">
          ✨ <em>{scene.moralLesson}</em>
        </div>
      )}
    </div>
  );
}
```

#### StoryCharacterGallery.tsx

```tsx
import React from 'react';
import type { StoryCharacter } from '../../services/MagicStoryService';
import './StoryCharacterGallery.css';

export interface StoryCharacterGalleryProps {
  characters: StoryCharacter[];
  onClose: () => void;
}

export function StoryCharacterGallery({ characters, onClose }: StoryCharacterGalleryProps) {
  return (
    <div className="character-gallery">
      <button onClick={onClose} className="btn-close">×</button>
      <h2>Conoce a los personajes</h2>
      <div className="character-grid">
        {characters.map((char, i) => (
          <div key={i} className={`character-card role-${char.role}`}>
            <div className="character-icon">
              {char.role === 'protagonist' && '🦸'}
              {char.role === 'antagonist' && '😈'}
              {char.role === 'helper' && '🤝'}
              {char.role === 'mentor' && '🧙'}
            </div>
            <h3>{char.name}</h3>
            <p className="description">{char.description}</p>
            {char.lesson && (
              <p className="lesson"><strong>Lección:</strong> {char.lesson}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
```

### 4.4 CSS para StoryBook (Estilo Infantil)

```css
/* src/components/storybook/StoryBookViewer.css */

.storybook-container {
  display: grid;
  grid-template-columns: 1fr 280px;
  grid-template-rows: auto 1fr auto;
  gap: 1.5rem;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 1.5rem;
  font-family: 'Comic Sans MS', 'Trebuchet MS', sans-serif;
  color: #333;
}

.storybook-header {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 1rem;
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.storybook-header h1 {
  flex: 1;
  margin: 0;
  font-size: 2rem;
  color: #667eea;
}

.theme-badge {
  background: #FFD600;
  color: #333;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-weight: bold;
  font-size: 0.9rem;
}

.storybook-main {
  grid-column: 1;
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
}

.storybook-sidebar {
  grid-column: 2;
  grid-row: 2 / 4;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.storybook-sidebar button {
  padding: 0.9rem;
  border: 2px solid #667eea;
  background: white;
  color: #667eea;
  font-weight: bold;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.storybook-sidebar button.active {
  background: #667eea;
  color: white;
}

.fun-fact {
  background: #FFF9E6;
  padding: 1rem;
  border-radius: 8px;
  border-left: 4px solid #FFD600;
  font-size: 0.9rem;
}

.storybook-footer {
  grid-column: 1 / -1;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 2rem;
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.btn-nav {
  padding: 0.9rem 1.5rem;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.2s ease;
}

.btn-nav:hover:not(:disabled) {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-nav:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.scene-indicator {
  font-weight: bold;
  font-size: 1.1rem;
  color: #333;
}

/* Animaciones */
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fade-in 0.4s ease-out;
}

.scene-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.scene-title {
  font-size: 1.8rem;
  color: #667eea;
  margin: 0;
}

.scene-description {
  font-size: 1.1rem;
  line-height: 1.6;
  color: #555;
  opacity: 0;
  transition: opacity 0.5s ease-out 0.3s;
}

.scene-description.visible {
  opacity: 1;
}

.dialogue-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin: 1rem 0;
}

.dialogue-bubble {
  background: #F0F0F0;
  padding: 1rem;
  border-radius: 12px;
  border-left: 4px solid #667eea;
  font-size: 1rem;
}

.educational-badge,
.moral-lesson {
  background: #E8F5E9;
  padding: 1rem;
  border-radius: 8px;
  font-size: 0.95rem;
  border-left: 4px solid #4CAF50;
}

.character-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin: 1rem 0;
}

.character-card {
  background: #F5F5F5;
  padding: 1rem;
  border-radius: 8px;
  text-align: center;
  border: 2px solid #DDD;
  transition: all 0.2s ease;
}

.character-card:hover {
  border-color: #667eea;
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
}

.character-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.character-card h3 {
  margin: 0.5rem 0;
  font-size: 1.1rem;
  color: #333;
}

.character-card .description {
  font-size: 0.9rem;
  color: #666;
  margin: 0.5rem 0;
}

.detected-elements {
  background: #E3F2FD;
  padding: 1rem;
  border-radius: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
  border-left: 4px solid #2196F3;
}

.element-tag {
  background: #2196F3;
  color: white;
  padding: 0.4rem 0.8rem;
  border-radius: 16px;
  font-size: 0.85rem;
  font-weight: bold;
}

.story-conclusion {
  background: linear-gradient(135deg, #FFD600 0%, #FFC107 100%);
  padding: 2rem;
  border-radius: 12px;
  margin-top: 2rem;
  text-align: center;
}

.story-conclusion h2 {
  margin-top: 0;
  font-size: 1.8rem;
  color: #333;
}

.story-conclusion .moral {
  background: rgba(255, 255, 255, 0.9);
  padding: 1rem;
  border-radius: 8px;
  font-style: italic;
  margin-top: 1rem;
}
```

---

## 5. ESTRUCTURA DE DIRECTORIOS NUEVA

```
src/
├── services/
│   └── MagicStoryService.ts (NUEVO)
│
├── components/ (NUEVA CARPETA)
│   └── storybook/ (NUEVA CARPETA)
│       ├── StoryBookViewer.tsx
│       ├── StoryBookViewer.css
│       ├── StorySceneRenderer.tsx
│       ├── StorySceneRenderer.css
│       ├── StoryCharacterGallery.tsx
│       ├── StoryCharacterGallery.css
│       └── VocabularyPanel.tsx
│
├── TrazoMagicoApp.tsx (NUEVO - app principal)
├── TrazoMagicoToolbar.tsx (NUEVO)
├── TrazoMagicoToolbar.css (NUEVO)
└── TrazoMagicoApp.css (NUEVO)
```

---

## 6. CONSIDERACIONES DE SEGURIDAD Y UX

### 6.1 Seguridad para Menores

✅ **Content Filtering:**
```typescript
// Función para sanitizar respuestas de IA
export async function sanitizeStoryForChildren(story: StoryJSON): Promise<StoryJSON> {
  const forbiddenWords = [
    'muerte', 'violencia', 'guerra', 'arma', 'drogas', 'alcohol',
    // ... agregar según política local
  ];

  // Escanear todas las propiedades de texto
  const sanitize = (text: string) => {
    for (const word of forbiddenWords) {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      text = text.replace(regex, '***');
    }
    return text;
  };

  return {
    ...story,
    title: sanitize(story.title),
    conclusion: sanitize(story.conclusion),
    scenes: story.scenes.map(scene => ({
      ...scene,
      description: sanitize(scene.description),
      dialogue: scene.dialogue?.map(d => ({
        ...d,
        text: sanitize(d.text),
      })),
    })),
  };
}
```

### 6.2 UX Amigable

- **Colores vibrantes y seguros:** Paleta limitada a 4 colores primarios
- **Emojis abundantes:** Refuerzo visual para cada escena/personaje
- **Retroalimentación inmediata:** Toasts, animaciones suaves
- **Accesibilidad:** Labels ARIA, tamaños de fuente grandes, contraste alto
- **Sin textos abrumadores:** Máximo 2-3 líneas por escena

### 6.3 Performance

```typescript
// Memoizar componentes costosos
const StorySceneRenderer = React.memo(({ scene }: StorySceneRendererProps) => {
  // ...
}, (prevProps, nextProps) => prevProps.scene.sequenceNumber === nextProps.scene.sequenceNumber);
```

---

## 7. FLUJO DE IMPLEMENTACIÓN (Roadmap)

### Fase 1: Fundación (1-2 semanas)
- [ ] Crear `TrazoMagicoToolbar` simplificada
- [ ] Exportar canvas a imagen (PNG base64)
- [ ] Integrar `MagicStoryService` con esquema JSON
- [ ] Configurar `.env` con claves de OpenRouter/Gemini

### Fase 2: Narrativa (1-2 semanas)
- [ ] Implementar prompts educativos por modo
- [ ] Testing prompts con diferentes edades/temas
- [ ] Ajustar esquema JSON según necesidades
- [ ] Sanitización de contenido

### Fase 3: Visualización (1-2 semanas)
- [ ] `StoryBookViewer` + `StorySceneRenderer`
- [ ] Animaciones y transiciones
- [ ] Galería de personajes
- [ ] Panel de vocabulario

### Fase 4: Polish & Testing (1 semana)
- [ ] E2E con diferentes dispositivos (tablets, móviles)
- [ ] Temas CSS responsivos
- [ ] Internacionalización (i18n) si lo requiere
- [ ] Performance + lazy loading de imágenes

---

## 8. EJEMPLO DE FLUJO COMPLETO

### Usuario finalprograma:

1. **Abre Trazo Mágico**, selectiona modo "Ciencia" y color azul
2. **Dibuja un cohete** en el lienzo
3. **Presiona "✨ ¡Hacer Magia!"**
4. Backend:
   - Canvas → PNG base64
   - OpenRouter `chat.completions` con GPT-4o vision
   - Prompt: "Eres narrador educativo. Modo: ciencia. Dibujo muestra: [análisis visual]. Crea historia JSON sobre viajes espaciales..."
5. IA responde con `StoryJSON`:
   ```json
   {
     "title": "Luna y los Astronautas",
     "theme": "ciencia",
     "detectedElements": ["cohete", "luna", "estrellas"],
     "characters": [
       {
         "name": "Luna",
         "role": "mentor",
         "lesson": "Gravedad mantiene órbitas"
       }
     ],
     "scenes": [
       {
         "title": "El Despegue",
         "educationalConcept": "Velocidad de escape (11.2 km/s)"
       }
     ],
     ...
   }
   ```
6. **Navega escenas** con botones, lee diálogos, ve personajes
7. **Aprende vocabulario científico** (órbita, atmósfera, etc.)

---

## Conclusión

**Trazo Mágico** es una adaptación dirigida del Ink Playground existente que:

✅ **Reutiliza:** StrokeBuilder, InkCanvas, OpenRouterService  
✅ **Simplifica:** UI infantil, 4 colores, 3 modos educativos  
✅ **Agrega:** Vision API + prompting narrativo + story-book UI  
✅ **Asegura:** Contenido filtrado, sin herramientas abrumadoras  
✅ **Escala:** Fácilmente extensible a más modos, temas, idiomas  

**Tiempo estimado:** 5-6 semanas para MVP funcional.
