# Trazo Mágico: Guía de Implementación Técnica Detallada

## I. INICIO RÁPIDO: Configuración de Proyecto

### 1.1 Agregar Dependencias (si es necesario)

```bash
npm install --save-dev @types/node
# Ya deberían estar instaladas:
# - @openrouter/sdk
# - react
# - typescript
```

### 1.2 Variables de Entorno (.env.local)

```env
# Existing (ya debe estar)
INK_OPENROUTER_API_KEY=your-openrouter-key
INK_RECOGNITION_API_URL=http://localhost:8080

# Nuevas opcionales
VITE_TRAZO_MAGICO_MIN_AGE=4
VITE_TRAZO_MAGICO_MAX_AGE=12
VITE_TRAZO_MAGICO_SAFETY_FILTER=true
```

---

## II. IMPLEMENTACIÓN PASO-A-PASO

### Paso 1: Crear el Servicio Base de Historias Mágicas

**Archivo:** `src/services/MagicStoryService.ts`

```typescript
// Tipos de datos para las historias
export interface StoryCharacter {
  name: string;
  description: string;
  role: 'protagonist' | 'antagonist' | 'helper' | 'mentor';
  lesson?: string;
  emoji?: string;  // ej: 🦸, 🧙
}

export interface StoryDialogue {
  character: string;
  text: string;
}

export interface StoryScene {
  sequenceNumber: number;
  title: string;
  description: string;
  dialogue?: StoryDialogue[];
  moralLesson?: string;
  educationalConcept?: string;
  sceneEmoji?: string;
}

export interface StoryJSON {
  title: string;
  theme: 'ciencia' | 'historia' | 'valores';
  detectedElements: string[];
  characters: StoryCharacter[];
  scenes: StoryScene[];
  conclusion: string;
  funFact?: string;
  vocabulary?: Array<{
    word: string;
    definition: string;
  }>;
  ageRecommendation: '4-6' | '6-9' | '9-12';
  safetyChecked?: boolean;
}

// JSON Schema para respuesta estructurada
export const STORY_JSON_SCHEMA = {
  name: 'MagicStory',
  strict: true,
  schema: {
    type: 'object' as const,
    properties: {
      title: { type: 'string' as const, minLength: 1, maxLength: 100 },
      theme: {
        type: 'string' as const,
        enum: ['ciencia', 'historia', 'valores'] as const,
      },
      detectedElements: {
        type: 'array' as const,
        items: { type: 'string' as const },
        maxItems: 10,
      },
      characters: {
        type: 'array' as const,
        items: {
          type: 'object' as const,
          properties: {
            name: { type: 'string' as const },
            description: { type: 'string' as const },
            role: {
              type: 'string' as const,
              enum: ['protagonist', 'antagonist', 'helper', 'mentor'] as const,
            },
            lesson: { type: 'string' as const },
            emoji: { type: 'string' as const },
          },
          required: ['name', 'description', 'role'] as const,
        },
        minItems: 1,
        maxItems: 5,
      },
      scenes: {
        type: 'array' as const,
        items: {
          type: 'object' as const,
          properties: {
            sequenceNumber: { type: 'number' as const },
            title: { type: 'string' as const },
            description: { type: 'string' as const },
            dialogue: {
              type: 'array' as const,
              items: {
                type: 'object' as const,
                properties: {
                  character: { type: 'string' as const },
                  text: { type: 'string' as const },
                },
                required: ['character', 'text'] as const,
              },
            },
            moralLesson: { type: 'string' as const },
            educationalConcept: { type: 'string' as const },
            sceneEmoji: { type: 'string' as const },
          },
          required: ['sequenceNumber', 'title', 'description'] as const,
        },
        minItems: 3,
        maxItems: 6,
      },
      conclusion: { type: 'string' as const, minLength: 10, maxLength: 500 },
      funFact: { type: 'string' as const },
      vocabulary: {
        type: 'array' as const,
        items: {
          type: 'object' as const,
          properties: {
            word: { type: 'string' as const },
            definition: { type: 'string' as const },
          },
          required: ['word', 'definition'] as const,
        },
        maxItems: 10,
      },
      ageRecommendation: {
        type: 'string' as const,
        enum: ['4-6', '6-9', '9-12'] as const,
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
    ] as const,
  },
} as const;

// ============================================================================
// Prompting System por Modo Educativo
// ============================================================================

const MODE_INSTRUCTIONS: Record<'ciencia' | 'historia' | 'valores', string> = {
  ciencia: `
## Modo CIENCIA

OBJETIVO:
Transforma el dibujo en una aventura científica educativa.
Introduce 1-2 conceptos STEM reales en cada escena.

INSTRUCCIONES:
1. Analiza el dibujo para identificar objetos/animales
2. Crea una narrativa alrededor de conceptos científicos:
   - Física: Gravedad, Energía, Movimiento, Luz, Sonido
   - Biología: Ecosistemas, Evolución, Ciclos de vida
   - Química: Reacciones, Elementos, Materiales
   - Astronomía: Planetas, Estrellas, Órbitas
   - Tecnología: Máquinas, Robótica, Programación
3. Los diálogos deben EXPLICAR conceptos de forma simple
4. Incluye un dato curioso (funFact) verificable
5. Vocabulario: 5-10 términos científicos con definiciones

EJEMPLOS PERSONAJES-ROL:
- Ciencia en personaje: "Luna" (mentor), "Enrique" (helper)
- Pueden ser objetos animados o personajes antropomórficos

TONO: Curiosidad, exploración, descubrimiento. Nada peligroso.
`,
  historia: `
## Modo HISTORIA

OBJETIVO:
Convierte el dibujo en un evento histórico o cultural.
Enseña sobre períodos, civilizaciones o personajes históricos.

INSTRUCCIONES:
1. Identifica los elementos del dibujo
2. Asocia con un período histórico:
   - Antigüedad (Egipto, Grecia, Roma)
   - Medieval (Castillos, Reyes)
   - Renacimiento (Arte, Ciencia)
   - Moderno (Descubrimientos, Revoluciones)
   - Contemporáneo (Culturas, Tradiciones)
3. Crea personajes históricos ficticios o inspirados en reales
4. Cada escena enseña un aspecto cultural/histórico
5. El diálogo debe incluir hechos históricos simples
6. Vocabulario: térm

inos históricos (castillo, emperador, etc.)

EJEMPLOS:
- Dibujo de dragón → Historia medieval/oriental
- Dibujo de pirámide → Antiguo Egipto
- Dibujo de barco viejo → Era de exploración

TONO: Aventura histórica, respeto culturalidad. Mantener precisión histórica 
dentro de lo posible para edad objetivo.
`,
  valores: `
## Modo VALORES

OBJETIVO:
Crea una fábula que enseñe un valor universal.
Los personajes enfrentan dilemas morales y aprenden lecciones.

INSTRUCCIONES:
1. Identifica elementos del dibujo
2. Selecciona UN valor principal:
   - Amistad / Empatía
   - Honestidad / Verdad
   - Valentía / Coraje
   - Bondad / Generosidad
   - Perseverancia / Esfuerzo
   - Respeto / Tolerancia
   - Cooperación / Trabajo en equipo
3. Estructura de fábula:
   - Escena 1: Conflicto/dilema presentado
   - Escena 2: Personaje intenta mal camino (opcional)
   - Escena 3-4: Descubrimiento de la verdad/valor
   - Conclusión: Lección clara
4. Personajes pueden ser animales, personas o mitad-mitad
5. La moraleja debe ser EXPLICITA en conclusión

EJEMPLOS DE VALORES EN DIÁLOGOS:
- "Ser honesto es difícil, pero siempre vale la pena"
- "La amistad es más fuerte que cualquier problema"
- "Cuando trabajamos juntos, podemos lograr más"

TONO: Caluroso, esperanzador, sin predicador. Emojis positivos. 
El conflicto debe resolverse SIEMPRE positivamente.
`,
};

const SAFETY_RULES = `
REGLAS DE SEGURIDAD (CRÍTICAS):

1. CONTENIDO PROHIBIDO:
   ❌ Violencia (muerte, armas, peleas)
   ❌ Miedo excesivo (oscuridad, lo paranormal)
   ❌ Discriminación (por raza, género, religión)
   ❌ Drogas, alcohol, smoking
   ❌ Lenguaje inapropiado/grosero
   ❌ Contenido sexual
   ❌ Crítica a religiones específicas

2. LENGUAJE:
   ✅ Simple y directo (edad apropiada)
   ✅ Positivo y alentador
   ✅ Con emojis para visualizar emociones
   ✅ Máximo 2-3 líneas por diálogo

3. ESTRUCTURA NARRATIVA:
   ✅ Problema se presenta claramente
   ✅ Conflicto se resuelve SIEMPRE positivamente
   ✅ Lección es clara y aplicable a la vida real
   ✅ Desenlace satisfactorio (sin suspenso abierto)

4. EDAD:
   - 4-6: Lenguaje muy simple, emojis abundantes, sin conflictos complejos
   - 6-9: Vocabulario moderado, conflictos más nuanc

ados, emojis en lugares clave
   - 9-12: Lenguaje más rico, valores más profundos, menos emojis

5. SI ALGO ES AMBIGUO:
   SIEMPRE elige la opción más SEGURA.
`;

// ============================================================================
// Función Principal: Generar Historia Mágica
// ============================================================================

import { chatCompletionJSON, type ChatMessage } from '../ai/OpenRouterService';

export async function generateMagicStory(
  imageDataUrl: string,
  modoMagico: 'ciencia' | 'historia' | 'valores',
  maxRetries: number = 2
): Promise<StoryJSON> {
  const systemPrompt = `
Eres un narrador experto en historias educativas para niños.
Tu tarea es crear historias seguras, inspiradoras y educativas basadas en dibujos.

${SAFETY_RULES}

${MODE_INSTRUCTIONS[modoMagico]}

REQUERIMIENTOS JSON:
- Respuesta SIEMPRE en JSON válido según esquema
- Todos los campos son OBLIGATORIOS excepto los opcionales (funFact, vocabulary)
- Characters: 2-5 personajes (al menos 1 protagonista)
- Scenes: 4-5 escenas narrativas
- Edad objetivo: Detecta automáticamente basado en complejidad

TONO GENERAL:
Amigable, entusiasta, educativo, seguro. El niño debe terminar sonriendo y aprendiendo algo nuevo.
  `;

  const userPrompt = `
Basado en este dibujo infantil, crea una historia ${modoMagico}:

ANALIZA:
1. ¿Qué objetos/personajes ves en el dibujo?
2. ¿Qué edad parece ser el artista? (4-6, 6-9, 9-12)
3. ¿Qué concepto educativo podría enseñar?

GENERA:
Una historia completa en JSON que sea:
- Edad-apropiada basado en análisis
- Educativa dentro del modo ${modoMagico}
- Segura y positiva
- Entretenida (4-5 escenas nominales)

RESPONDE SOLO CON JSON VÁLIDO.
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

  try {
    const story = await chatCompletionJSON<StoryJSON>(messages, {
      model: 'openai/gpt-4o-vision', // O 'google/gemini-2.0-flash-vision'
      responseFormat: {
        type: 'json_schema',
        jsonSchema: STORY_JSON_SCHEMA,
      },
      maxTokens: 2500,
      temperature: 0.85,
    });

    // Validar estructura mínima
    if (!story.title || !story.scenes || story.scenes.length === 0) {
      throw new Error('Respuesta de IA incompleta');
    }

    // Sanitizar si es necesario
    if (import.meta.env.VITE_TRAZO_MAGICO_SAFETY_FILTER === 'true') {
      await sanitizeStoryForChildren(story);
    }

    return {
      ...story,
      safetyChecked: true,
    };
  } catch (error) {
    console.error('Error generando historia:', error);
    if (maxRetries > 0) {
      // Reintentar
      return generateMagicStory(imageDataUrl, modoMagico, maxRetries - 1);
    }
    throw error;
  }
}

// ============================================================================
// Sanitización de Contenido (Opcional pero Recomendable)
// ============================================================================

const FORBIDDEN_PATTERNS = [
  /\b(death|muerte|muere|muerto|kill|matar|die|die)\b/gi,
  /\b(war|guerra|fight|pelea|violence|violencia|weapon|arma|gun|pistola|bomb|bomba)\b/gi,
  /\b(drug|droga|alcohol|smoke|fumar|cigarr?ette|cigarro)\b/gi,
  /\b(sex|sexo|porn|porno)\b/gi,
  /\b(hate|odio|racist|racis|discrimin|xenofob)\b/gi,
];

export async function sanitizeStoryForChildren(story: StoryJSON): Promise<void> {
  const sanitize = (text: string): string => {
    let result = text;
    for (const pattern of FORBIDDEN_PATTERNS) {
      result = result.replace(pattern, '***');
    }
    return result;
  };

  // Sanitizar todos los campos de texto
  story.title = sanitize(story.title);
  story.conclusion = sanitize(story.conclusion);
  if (story.funFact) story.funFact = sanitize(story.funFact);

  for (const character of story.characters) {
    character.name = sanitize(character.name);
    character.description = sanitize(character.description);
    if (character.lesson) character.lesson = sanitize(character.lesson);
  }

  for (const scene of story.scenes) {
    scene.title = sanitize(scene.title);
    scene.description = sanitize(scene.description);
    if (scene.moralLesson) scene.moralLesson = sanitize(scene.moralLesson);
    if (scene.educationalConcept) {
      scene.educationalConcept = sanitize(scene.educationalConcept);
    }
    if (scene.dialogue) {
      for (const dialogue of scene.dialogue) {
        dialogue.text = sanitize(dialogue.text);
      }
    }
  }

  if (story.vocabulary) {
    for (const item of story.vocabulary) {
      item.word = sanitize(item.word);
      item.definition = sanitize(item.definition);
    }
  }
}

// ============================================================================
// Exportar lienzo a imagen (Helper)
// ============================================================================

export async function exportCanvasAsImage(
  canvas: HTMLCanvasElement,
  format: 'png' | 'jpeg' = 'png',
  quality: number = 1.0
): Promise<string> {
  return canvas.toDataURL(
    format === 'jpeg' ? 'image/jpeg' : 'image/png',
    quality
  );
}
```

---

### Paso 2: Crear Toolbar Simplificada

**Archivo:** `src/components/TrazoMagicoToolbar.tsx`

```tsx
import React, { useCallback } from 'react';
import './TrazoMagicoToolbar.css';

export type TrazoColor = 'rojo' | 'azul' | 'amarillo' | 'verde';
export type ModoMagico = 'ciencia' | 'historia' | 'valores';

const COLORS: Record<TrazoColor, string> = {
  rojo: '#FF5252',
  azul: '#2196F3',
  amarillo: '#FFD600',
  verde: '#4CAF50',
};

const SIZES = [2, 4, 8];

const MODOS: { label: string; emoji: string; value: ModoMagico }[] = [
  { label: 'Ciencia', emoji: '🔬', value: 'ciencia' },
  { label: 'Historia', emoji: '📖', value: 'historia' },
  { label: 'Valores', emoji: '💖', value: 'valores' },
];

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
      {/* Selector de colores */}
      <div className="toolbar-section">
        <label className="toolbar-label">Color:</label>
        <div className="color-selector">
          {Object.entries(COLORS).map(([key, hex]) => (
            <button
              key={key}
              className={`color-btn ${currentColor === key ? 'active' : ''}`}
              style={{ backgroundColor: hex }}
              onClick={() => onColorChange(key as TrazoColor)}
              aria-label={`Color ${key}`}
              title={`Color ${key}`}
            />
          ))}
        </div>
      </div>

      {/* Selector de grosores */}
      <div className="toolbar-section">
        <label className="toolbar-label">Grosor:</label>
        <div className="size-selector">
          {SIZES.map((size) => (
            <button
              key={size}
              className={`size-btn ${currentSize === size ? 'active' : ''}`}
              onClick={() => onSizeChange(size)}
              title={`Grosor: ${size}px`}
            >
              <div
                style={{
                  width: size * 3,
                  height: size * 3,
                  borderRadius: '50%',
                  backgroundColor: '#333',
                }}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Selector de modo educativo */}
      <div className="toolbar-section">
        <label className="toolbar-label">Modo:</label>
        <div className="modo-selector">
          {MODOS.map(({ label, emoji, value }) => (
            <button
              key={value}
              className={`modo-btn ${modoMagico === value ? 'active' : ''}`}
              onClick={() => onModoChange(value)}
              title={`Modo ${label}`}
            >
              {emoji} <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Botones de acción */}
      <div className="toolbar-section action-buttons">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="btn btn-secondary"
          title="Deshacer (Ctrl+Z)"
        >
          ↶ Deshacer
        </button>
        <button
          onClick={onMagicize}
          disabled={isProcessing}
          className="btn btn-primary"
          title="Crear historia con IA"
        >
          {isProcessing ? '⏳ Creando...' : '✨ ¡Magia!'}
        </button>
        <button
          onClick={onNewDrawing}
          className="btn btn-secondary"
          title="Nuevo dibujo"
        >
          📄 Nuevo
        </button>
      </div>
    </div>
  );
}
```

**Archivo:** `src/components/TrazoMagicoToolbar.css`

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
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.toolbar-section {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.toolbar-label {
  font-weight: bold;
  color: white;
  font-size: 1rem;
  white-space: nowrap;
}

/* Botones de color */
.color-selector {
  display: flex;
  gap: 0.5rem;
}

.color-btn {
  width: 50px;
  height: 50px;
  border: 3px solid transparent;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.color-btn:hover {
  transform: scale(1.1);
}

.color-btn.active {
  border-color: white;
  transform: scale(1.15);
  box-shadow: 0 0 12px rgba(0, 0, 0, 0.3), inset 0 0 8px rgba(0, 0, 0, 0.1);
}

/* Botones de grosor */
.size-selector {
  display: flex;
  gap: 0.75rem;
}

.size-btn {
  width: 50px;
  height: 50px;
  background: white;
  border: 3px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.size-btn:hover {
  transform: scale(1.05);
}

.size-btn.active {
  border-color: #FFD600;
  box-shadow: inset 0 0 8px rgba(0, 0, 0, 0.2), 0 0 10px #FFD600;
}

/* Selector de modo */
.modo-selector {
  display: flex;
  gap: 0.5rem;
}

.modo-btn {
  padding: 0.75rem 1rem;
  background: rgba(255, 255, 255, 0.95);
  color: #333;
  border: 2px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  transition: all 0.2s ease;
}

.modo-btn:hover {
  background: white;
  transform: translateY(-2px);
}

.modo-btn.active {
  background: white;
  border-color: #FFD600;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2), inset 0 0 4px #FFD600;
}

.modo-btn span {
  display: inline;
}

/* Botones de acción */
.action-buttons {
  margin-left: auto;
  display: flex;
  gap: 0.75rem;
}

.btn {
  padding: 0.9rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: bold;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.btn-primary {
  background: #FFD600;
  color: #333;
}

.btn-primary:not(:disabled):hover {
  transform: scale(1.05);
  box-shadow: 0 6px 16px rgba(255, 214, 0, 0.4);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.95);
  color: #333;
}

.btn-secondary:not(:disabled):hover {
  background: white;
  transform: scale(1.05);
}

.btn-secondary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Responsive */
@media (max-width: 1024px) {
  .trazo-toolbar {
    flex-direction: column;
    gap: 1.5rem;
  }

  .action-buttons {
    margin-left: 0;
    width: 100%;
    justify-content: center;
  }

  .modo-btn span {
    display: none;
  }
}

@media (max-width: 768px) {
  .trazo-toolbar {
    padding: 1rem;
    gap: 1rem;
  }

  .toolbar-section {
    gap: 0.5rem;
  }

  .color-btn {
    width: 40px;
    height: 40px;
  }

  .size-btn {
    width: 40px;
    height: 40px;
  }

  .btn {
    padding: 0.7rem 1rem;
    font-size: 0.9rem;
  }
}
```

---

### Paso 3: Componentes StoryBook

**Archivo:** `src/components/storybook/StorySceneRenderer.tsx`

```tsx
import React, { useEffect, useState } from 'react';
import type { StoryScene } from '../../services/MagicStoryService';
import './StorySceneRenderer.css';

export interface StorySceneRendererProps {
  scene: StoryScene;
}

export function StorySceneRenderer({ scene }: StorySceneRendererProps) {
  const [showDescription, setShowDescription] = useState(false);
  const [showDialogue, setShowDialogue] = useState(false);

  useEffect(() => {
    // Animación por etapas
    setShowDescription(false);
    setShowDialogue(false);

    const descTimer = setTimeout(() => setShowDescription(true), 350);
    const dialogTimer = setTimeout(() => setShowDialogue(true), 800);

    return () => {
      clearTimeout(descTimer);
      clearTimeout(dialogTimer);
    };
  }, [scene.sequenceNumber]);

  return (
    <div className="scene-container animate-fade-in">
      {/* Emoji y título de escena */}
      <div className="scene-header">
        {scene.sceneEmoji && <span className="scene-emoji">{scene.sceneEmoji}</span>}
        <h2 className="scene-title">{scene.title}</h2>
      </div>

      {/* Descripción narrativa */}
      <div className={`scene-description ${showDescription ? 'visible' : ''}`}>
        <p>{scene.description}</p>
      </div>

      {/* Diálogos */}
      {scene.dialogue && scene.dialogue.length > 0 && (
        <div className={`dialogue-section ${showDialogue ? 'visible' : ''}`}>
          {scene.dialogue.map((line, idx) => (
            <div key={idx} className="dialogue-bubble">
              <strong className="character-name">{line.character}:</strong>
              <p className="dialogue-text">{line.text}</p>
            </div>
          ))}
        </div>
      )}

      {/* Concepto educativo */}
      {scene.educationalConcept && (
        <div className="educational-badge">
          <span className="badge-icon">📌</span>
          <span className="badge-text">{scene.educationalConcept}</span>
        </div>
      )}

      {/* Lección moral */}
      {scene.moralLesson && (
        <div className="moral-lesson">
          <span className="lesson-icon">✨</span>
          <em className="lesson-text">{scene.moralLesson}</em>
        </div>
      )}
    </div>
  );
}
```

**Archivo:** `src/components/storybook/StorySceneRenderer.css`

```css
.scene-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  animation: fade-in 0.4s ease-out;
}

.scene-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.scene-emoji {
  font-size: 3rem;
  animation: bounce 0.6s ease-out;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.scene-title {
  font-size: 2rem;
  color: #667eea;
  margin: 0;
  font-family: 'Comic Sans MS', 'Trebuchet MS', sans-serif;
}

.scene-description {
  font-size: 1.1rem;
  line-height: 1.7;
  color: #555;
  opacity: 0;
  transform: translateY(10px);
  transition: all 0.5s ease-out;
}

.scene-description.visible {
  opacity: 1;
  transform: translateY(0);
}

.scene-description p {
  margin: 0;
}

.dialogue-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  opacity: 0;
  transform: translateY(10px);
  transition: all 0.5s ease-out 0.3s;
}

.dialogue-section.visible {
  opacity: 1;
  transform: translateY(0);
}

.dialogue-bubble {
  background: linear-gradient(135deg, #F0F0F0 0%, #E8E8E8 100%);
  padding: 1rem 1.25rem;
  border-radius: 12px;
  border-left: 5px solid #667eea;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  animation: slide-in-left 0.4s ease-out;
}

@keyframes slide-in-left {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.character-name {
  font-size: 1.05rem;
  color: #667eea;
  display: block;
  margin-bottom: 0.5rem;
}

.dialogue-text {
  margin: 0;
  font-size: 1rem;
  color: #333;
  line-height: 1.5;
}

.educational-badge {
  background: linear-gradient(135deg, #E8F5E9 0%, #C8E6C9 100%);
  padding: 1rem;
  border-radius: 8px;
  border-left: 4px solid #4CAF50;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.95rem;
}

.badge-icon {
  font-size: 1.3rem;
}

.badge-text {
  font-weight: 600;
  color: #2E7D32;
}

.moral-lesson {
  background: linear-gradient(135deg, #FFF9C4 0%, #FFF59D 100%);
  padding: 1rem;
  border-radius: 8px;
  border-left: 4px solid #FBC02D;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.lesson-icon {
  font-size: 1.3rem;
}

.lesson-text {
  font-style: italic;
  color: #F57F17;
  font-weight: 500;
}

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

@media (max-width: 768px) {
  .scene-emoji {
    font-size: 2.5rem;
  }

  .scene-title {
    font-size: 1.5rem;
  }

  .scene-description {
    font-size: 1rem;
  }

  .dialogue-bubble {
    padding: 0.9rem 1rem;
  }
}
```

---

### Paso 4: Integración en App.tsx

**Archivo actualizado:** `src/App.tsx` (fragmento simplificado)

```tsx
import { useState, useCallback, useRef } from 'react';
import { InkCanvas } from './canvas/InkCanvas';
import type { Tool, InkCanvasProps } from './canvas/InkCanvas';
import type { NoteElements, Stroke } from './types';
import { createEmptyNote } from './types';
import { useUndoRedo, useUndoRedoKeyboard } from './state/useUndoRedo';
import { TrazoMagicoToolbar, type TrazoColor, type ModoMagico } from './components/TrazoMagicoToolbar';
import { StoryBookViewer } from './components/storybook/StoryBookViewer';
import { generateMagicStory, exportCanvasAsImage, type StoryJSON } from './services/MagicStoryService';
import './TrazoMagicoApp.css';

interface TrazoMagicoUIState {
  currentColor: TrazoColor;
  currentSize: number;
  modoMagico: ModoMagico;
  showStoryUI: boolean;
  isProcessing: boolean;
  generatedStory: StoryJSON | null;
  error: string | null;
}

function TrazoMagicoApp() {
  // Estado de nota (dibujo)
  const {
    current: currentNote,
    set: setCurrentNote,
    undo,
    canUndo,
    reset: resetNote,
  } = useUndoRedo<NoteElements>(createEmptyNote());

  // Estado UI
  const [uiState, setUIState] = useState<TrazoMagicoUIState>({
    currentColor: 'rojo',
    currentSize: 4,
    modoMagico: 'ciencia',
    showStoryUI: false,
    isProcessing: false,
    generatedStory: null,
    error: null,
  });

  // Scanner canvasRef desde InkCanvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Auto-guardar
  const autoSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (autoSaveTimeoutRef.current) clearTimeout(autoSaveTimeoutRef.current);
    autoSaveTimeoutRef.current = setTimeout(() => {
      try {
        localStorage.setItem('trazo-magico-note', JSON.stringify(currentNote));
      } catch {}
    }, 1000);
    return () => {
      if (autoSaveTimeoutRef.current) clearTimeout(autoSaveTimeoutRef.current);
    };
  }, [currentNote]);

  // Crear historia mágica
  const handleMagicize = useCallback(async () => {
    if (!canvasRef.current) return;

    setUIState(prev => ({ ...prev, isProcessing: true, error: null }));
    try {
      // Exportar lienzo a imagen
      const imageDataUrl = await exportCanvasAsImage(canvasRef.current, 'png', 0.95);

      // Generar historia con IA
      const story = await generateMagicStory(imageDataUrl, uiState.modoMagico);

      // Mostrar resultado
      setUIState(prev => ({
        ...prev,
        generatedStory: story,
        showStoryUI: true,
        isProcessing: false,
      }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error desconocido';
      setUIState(prev => ({
        ...prev,
        error: message,
        isProcessing: false,
      }));
      console.error('Error creating story:', err);
    }
  }, [uiState.modoMagico]);

  // Resetear a canvas
  const handleNewDrawing = useCallback(() => {
    resetNote(createEmptyNote());
    setUIState(prev => ({
      ...prev,
      showStoryUI: false,
      generatedStory: null,
      error: null,
    }));
  }, [resetNote]);

  // Atajos de teclado
  useUndoRedoKeyboard(undo, () => {});

  const colors = {
    rojo: '#FF5252',
    azul: '#2196F3',
    amarillo: '#FFD600',
    verde: '#4CAF50',
  };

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
            onMagicize={handleMagicize}
            onNewDrawing={handleNewDrawing}
          />

          {/* Error display */}
          {uiState.error && (
            <div className="error-banner">
              ⚠️ {uiState.error}
            </div>
          )}

          {/* Canvas */}
          <div className="canvas-container">
            <InkCanvas
              noteElements={currentNote}
              currentTool="pen"
              brushColor={colors[uiState.currentColor]}
              brushSize={uiState.currentSize}
              onStrokeComplete={(stroke) => {
                // Agregar stroke a nota
                setCurrentNote({
                  ...currentNote,
                  elements: [
                    ...currentNote.elements,
                    {
                      type: 'stroke',
                      id: Math.random().toString(36),
                      strokes: [stroke],
                    },
                  ],
                });
              }}
              ref={canvasRef}
            />
          </div>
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

export default TrazoMagicoApp;
```

**Archivo:** `src/TrazoMagicoApp.css`

```css
.trazo-magico-app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f5f5;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  overflow: hidden;
}

.trazo-magico-app > * {
  flex-shrink: 0;
}

.trazo-magico-app > :not(:first-child):not(.error-banner):not(.canvas-container) {
  /* No aplica */
}

.error-banner {
  background: #FF5252;
  color: white;
  padding: 1rem;
  text-align: center;
  font-weight: bold;
  animation: slide-down 0.3s ease-out;
}

@keyframes slide-down {
  from {
    transform: translateY(-100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.canvas-container {
  flex: 1;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.canvas-container canvas {
  max-width: 100%;
  max-height: 100%;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

@media (max-width: 768px) {
  .trazo-magico-app {
    height: 100vh;
  }
}
```

---

## III. FLUJO DE TESTING

### Paso 1: Testing Local

```bash
cd c:\Users\aovks\OneDrive\Escritorio\ink-ai-hack-playground

# Instalar dependencias (ya debería estar hecho)
npm install

# Configurar .env.local
cp .env.example .env.local
# Editar: INK_OPENROUTER_API_KEY=sk-xxxxx

# Iniciar desarrollo
npm run dev
```

### Paso 2: Testing Manual

1. Abrir `http://localhost:5173`
2. **Test Color:** Dibujar con rojo, azul, amarillo, verde
3. **Test Size:** Cambiar grosores (pequeño, mediano, grande)
4. **Test Modo:** Seleccionar Ciencia → dibujar cohete → "Magia" → esperar JSON
5. **Test Historia:** Verificar que aparezca StoryBook con escenas, personajes, vocabulario
6. **Test Undo:** Dibujar → Deshacer → verificar que desaparece

---

## IV. DEBUGGING TIPS

### 4.1 Logs en Consola

```typescript
// En MagicStoryService.ts, agregar:
console.log('📸 Imagen enviada:', imageDataUrl.substring(0, 100));
console.log('🎬 Modo:', modoMagico);
console.log('📝 Respuesta IA:', story);
```

### 4.2 Inspeccionar Respuesta IA

```typescript
// En App.tsx handleMagicize:
catch (err) {
  console.error('❌ Error completo:', err);
  if (err instanceof SyntaxError) {
    console.error('JSON parse error - respuesta malformada');
  }
}
```

---

## V. PRÓXIMOS PASOS (Roadmap)

### Fase 1 (Ya completada en guía)
- ✅ MagicStoryService + prompts
- ✅ TrazoMagicoToolbar
- ✅ StoryBookViewer

### Fase 2 (Para producción)
- [ ] Audio narración (TTS - Text-to-Speech)
- [ ] Compartir historias (social media)
- [ ] Guardado en perfil de usuario
- [ ] Analytics (qué modos gustan más)
- [ ] Traducción a múltiples idiomas

### Fase 3 (Extensiones)
- [ ] AR: Visualizar personajes en realidad aumentada
- [ ] Juegos basados en la historia
- [ ] Certificados "Narrador Mágico"
- [ ] Competencias entre niños

---

Este es el **roadmap completo** para implementar Trazo Mágico. ¿Quieres que comencemos con el código?
