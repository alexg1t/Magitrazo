// Trazo Mágico: Educational Story Generation Service
// Converts drawings into narrative stories for children using GPT-4o Vision

import { chatCompletionJSON, type ChatMessage } from '../ai/OpenRouterService';

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface VocabularyWord {
  word: string;
  definition: string;
  exampleSentence?: string;
  relatedWords?: string[];
}

export interface StoryCharacter {
  name: string;
  description: string;
  role: 'protagonist' | 'antagonist' | 'helper' | 'mentor';
  lesson?: string;
  emoji?: string;
  personality?: string;
  specialAbility?: string;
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
  titleEmoji?: string;
  theme: 'ciencia' | 'historia' | 'valores';
  educationalMode?: 'ciencia' | 'historia' | 'valores';
  description: string;
  detectedElements: string[];
  characters: StoryCharacter[];
  scenes: StoryScene[];
  conclusion: string;
  funFact?: string;
  vocabulary?: VocabularyWord[];
  vocabularyList?: VocabularyWord[];
  ageRecommendation: '4-6' | '6-9' | '9-12';
  safetyChecked?: boolean;
}

// ============================================================================
// JSON SCHEMA FOR OPENROUTER
// ============================================================================

export const STORY_JSON_SCHEMA = {
  name: 'MagicStory',
  strict: true,
  schema: {
    type: 'object',
    additionalProperties: false,
    properties: {
      title: { type: 'string', minLength: 1, maxLength: 100 },
      titleEmoji: { type: 'string' },
      description: { type: 'string', minLength: 1, maxLength: 300 },
      theme: {
        type: 'string',
        enum: ['ciencia', 'historia', 'valores'],
      },
      educationalMode: {
        type: 'string',
        enum: ['ciencia', 'historia', 'valores'],
      },
      detectedElements: {
        type: 'array',
        items: { type: 'string' },
        maxItems: 10,
      },
      characters: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            name: { type: 'string' },
            description: { type: 'string' },
            personality: { type: 'string' },
            role: {
              type: 'string',
              enum: ['protagonist', 'antagonist', 'helper', 'mentor'],
            },
            lesson: { type: 'string' },
            emoji: { type: 'string' },
            specialAbility: { type: 'string' },
          },
          required: ['name', 'description', 'role', 'personality', 'lesson', 'emoji', 'specialAbility'],
        },
        minItems: 1,
        maxItems: 5,
      },
      scenes: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            sequenceNumber: { type: 'number' },
            title: { type: 'string' },
            description: { type: 'string' },
            dialogue: {
              type: 'array',
              items: {
                type: 'object',
                additionalProperties: false,
                properties: {
                  character: { type: 'string' },
                  text: { type: 'string' },
                },
                required: ['character', 'text'],
              },
            },
            moralLesson: { type: 'string' },
            educationalConcept: { type: 'string' },
            sceneEmoji: { type: 'string' },
          },
          required: ['sequenceNumber', 'title', 'description', 'dialogue', 'moralLesson', 'educationalConcept', 'sceneEmoji'],
        },
        minItems: 3,
        maxItems: 6,
      },
      conclusion: { type: 'string', minLength: 10, maxLength: 500 },
      funFact: { type: 'string' },
      vocabulary: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            word: { type: 'string' },
            definition: { type: 'string' },
            exampleSentence: { type: 'string' },
            relatedWords: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['word', 'definition', 'exampleSentence', 'relatedWords'],
        },
        maxItems: 10,
      },
      ageRecommendation: {
        type: 'string',
        enum: ['4-6', '6-9', '9-12'],
      },
    },
    required: [
      'title',
      'titleEmoji',
      'description',
      'theme',
      'educationalMode',
      'detectedElements',
      'characters',
      'scenes',
      'conclusion',
      'funFact',
      'vocabulary',
      'ageRecommendation',
    ],
  },
} as const;

// ============================================================================
// MODE-SPECIFIC INSTRUCTIONS
// ============================================================================

const MODE_INSTRUCTIONS: Record<'ciencia' | 'historia' | 'valores', string> = {
  ciencia: `
## Modo CIENCIA

OBJETIVO: Transforma el dibujo en una aventura científica con conceptos STEM reales.

INSTRUCCIONES:
1. Identifica objetos/seres vivos en el dibujo
2. Crea una narrativa alrededor de conceptos científicos:
   - Física: Gravedad, Energía, Movimiento, Luz, Sonido
   - Biología: Ecosistemas, Evolución, Ciclos de vida
   - Química: Reacciones, Elementos, Materiales
   - Astronomía: Planetas, Estrellas, Órbitas
   - Tecnología: Máquinas, Robótica, Programación
3. Los diálogos deben EXPLICAR conceptos con lenguaje simple
4. Incluye UN dato curioso verificable
5. Vocabulario: 5-10 términos científicos con definiciones simples

TONO: Curiosidad, exploración, descubrimiento. Nada aterrador.
LENGUAJE: Simple, positivo, con emojis. Máximo 2 líneas por diálogo.
`,
  historia: `
## Modo HISTORIA

OBJETIVO: Transforma el dibujo en un evento histórico o aventura cultural.

INSTRUCCIONES:
1. Identifica elementos en el dibujo
2. Asocia con un período histórico:
   - Antigüedad (Egipto, Grecia, Roma)
   - Medieval (Castillos, Reyes)
   - Renacimiento (Arte, Ciencia)
   - Moderno (Descubrimientos, Revoluciones)
   - Contemporáneo (Culturas, Tradiciones)
3. Crea personajes ficticios o inspirados históricamente
4. Cada escena enseña un aspecto cultural/histórico
5. Los diálogos incluyen hechos históricos simples
6. Vocabulario: términos históricos (castillo, emperador, etc.)

TONO: Aventura histórica, respeto cultural. Mantén precisión histórica donde sea posible.
LENGUAJE: Simple, atractivo, emojis en momentos clave. Máximo 2 líneas por diálogo.
`,
  valores: `
## Modo VALORES

OBJETIVO: Crea una fábula que enseñe un valor universal.

INSTRUCCIONES:
1. Identifica elementos en el dibujo
2. Selecciona UN valor principal:
   - Amistad / Empatía
   - Honestidad / Verdad
   - Valentía / Coraje
   - Bondad / Generosidad
   - Perseverancia / Esfuerzo
   - Respeto / Tolerancia
   - Cooperación / Teamwork
3. Estructura de fábula:
   - Escena 1: Conflicto/dilema presentado
   - Escena 2: Personaje descubre el camino correcto (opcional)
   - Escena 3-4: Verdad revelada/aprendida
   - Conclusión: Lección explícita
4. La resolución debe ser SIEMPRE positiva
5. Los personajes pueden ser animales, personas o seres mitológicos

TONO: Cálido, esperanzador, nunca moralizante. El niño debe terminar sonriendo y aprendiendo.
LENGUAJE: Simple, positivo, abundancia de emojis. Máximo 3 líneas por diálogo.
`,
};

const SAFETY_RULES = `
REGLAS CRÍTICAS DE SEGURIDAD:

✅ PERMITIDO:
- Aventuras amistosas
- Conflictos educacionales
- Resoluciones positivas
- Desafíos apropiados para la edad
- Diversidad y representación de personajes

❌ PROHIBIDO:
- Violencia (muerte, armas, peleas)
- Miedo excesivo (oscuridad, paranormal)
- Discriminación (raza, género, religión)
- Drogas, alcohol, tabaco
- Lenguaje inapropiado o profanidad
- Contenido sexual
- Crítica religiosa

ADAPTACIÓN POR EDAD:
- 4-6: Lenguaje muy simple, muchos emojis, sin conflictos complejos
- 6-9: Vocabulario moderado, conflictos más matizados, emojis en momentos clave
- 9-12: Lenguaje más rico, valores más profundos, uso selectivo de emojis

SI TIENES DUDAS: Siempre elige la opción MÁS SEGURA.
`;

// ============================================================================
// MAIN FUNCTION: GENERATE MAGIC STORY
// ============================================================================

export interface GenerationOptions {
  childAge?: number;
  language?: string;
  includeVocabulary?: boolean;
  specificTopic?: string; // e.g., "biología marina", "Renacimiento italiano", "amistad"
}

export async function generateMagicStory(
  imageDataUrl: string,
  modoMagico: 'ciencia' | 'historia' | 'valores',
  options?: GenerationOptions,
  maxRetries: number = 2
): Promise<StoryJSON> {
  const systemPrompt = `
Eres un cuentacuentos experto especializado en crear narrativas educativas para niños de 4-12 años.

Tu tarea es transformar los dibujos de los niños en historias seguras, inspiradoras y educativas.

IMPORTANTE: Genera SOLO historias basadas en texto con imágenes estáticas. SIN videos, animaciones o contenido multimedia.

${SAFETY_RULES}

${MODE_INSTRUCTIONS[modoMagico]}

REQUISITOS DE RESPUESTA:
- SIEMPRE responde en JSON válido que coincida con el esquema proporcionado
- Todos los campos requeridos son obligatorios
- Personajes: 2-5 (al menos 1 protagonista)
- Escenas: máximo 4-5 escenas narrativas
- Detecta automáticamente la edad objetivo según la complejidad del dibujo
- Cada elemento de la historia debe ser educativo + entretenido + seguro
- SIN videos, animaciones o elementos multimedia
`;

  let userPrompt = `
Basado en el dibujo del niño, crea una historia ${modoMagico} ELABORADA y DETALLADA en formato JSON.
La historia debe ser SOLO TEXTO con imágenes estáticas - SIN videos ni animaciones.

ANALIZA EL DIBUJO:
1. ¿Qué objetos/personajes ves?
2. ¿Qué grupo de edad probablemente lo hizo? (4-6, 6-9, 9-12)
3. ¿Qué concepto educativo podría enseñar?

GENERA UNA HISTORIA COMPLETA Y ELABORADA EN JSON CON TODOS ESTOS CAMPOS:
- title: Título corto y atractivo
- titleEmoji: Un único emoji que represente la historia
- description: Descripción de 1-2 oraciones
- theme: '${modoMagico}' (DEBE ser exactamente este valor)
- educationalMode: '${modoMagico}' (DEBE ser exactamente este valor)
- detectedElements: Array de elementos que ves en el dibujo - DESCRIBE DETALLADAMENTE cada uno (5-8 items)
- characters: Array con 3-5 objetos de personaje, CADA UNO con:
  * name: Nombre único y memorable
  * description: Descripción física detallada para generar imágenes
  * role: Uno de ['protagonist', 'antagonist', 'helper', 'mentor']
  * personality: Rasgos de personalidad detallados
  * lesson: Qué enseña este personaje
  * emoji: Un emoji para este personaje
  * specialAbility: Un poder o habilidad especial interesante
- scenes: Array con 5-6 objetos de escena ELABORADAS, CADA UNO con:
  * sequenceNumber: 1, 2, 3, etc.
  * title: Título descriptivo de la escena
  * description: Descripción MUY DETALLADA (150-250 palabras) incluyendo: (1) qué personajes aparecen y qué están haciendo, (2) colores específicos y elementos visuales, (3) emociones y expresiones faciales, (4) ambiente y ubicación, (5) detalles interesantes del fondo. ESTA SERÁ USADA PARA GENERAR IMÁGENES - debe ser lo suficientemente descriptiva para que se pueda dibujar sin ambigüedad
  * dialogue: Array de 2-4 intercambios de diálogo (al menos 2)
  * moralLesson: Qué aprendemos en esta escena
  * educationalConcept: Valor educativo importante
  * sceneEmoji: Emoji para esta escena
- conclusion: Conclusión de la historia (80-150 palabras, más elaborada)
- funFact: Un hecho interesante relacionado con el tema
- vocabulary: Array con 5-8 palabras de vocabulario, CADA UNO con:
  * word: La palabra
  * definition: Definición simple pero completa
  * exampleSentence: Oración usando la palabra
  * relatedWords: Array de 2-3 palabras relacionadas
- ageRecommendation: Grupo de edad ('4-6', '6-9', o '9-12')

REQUISITOS ESPECIALES:
- Las descripciones de escenas deben ser VISUALES y DETALLADAS para que puedan convertirse en imágenes
- Incluye descripciones de colores, formas, emociones y elementos del entorno
- Los diálogos deben ser naturales y enseñar mientras entretienen
- Asegúrate que la historia tenga un arco narrativo completo

RESPONDE SOLO CON JSON VÁLIDO QUE COINCIDA CON ESTOS CAMPOS.
`;

  // Agregar contexto específico si se proporciona
  if (options?.specificTopic) {
    userPrompt = `
Basado en el dibujo del niño, crea una historia ${modoMagico} ELABORADA y DETALLADA enfocada en "${options.specificTopic}" en formato JSON.
La historia debe ser SOLO TEXTO con imágenes estáticas - SIN videos ni animaciones.

ANALIZA EL DIBUJO:
1. ¿Qué objetos/personajes ves?
2. ¿Qué grupo de edad probablemente lo hizo? (4-6, 6-9, 9-12)
3. ¿Cómo se puede relacionar este dibujo con "${options.specificTopic}"?

GENERA UNA HISTORIA COMPLETA Y ELABORADA EN JSON CON TODOS ESTOS CAMPOS:
- title: Título corto y atractivo relacionado con "${options.specificTopic}"
- titleEmoji: Un único emoji que represente la historia
- description: Descripción de 1-2 oraciones
- theme: '${modoMagico}' (DEBE ser exactamente este valor)
- educationalMode: '${modoMagico}' (DEBE ser exactamente este valor)
- detectedElements: Array de elementos que ves en el dibujo relacionados con "${options.specificTopic}" (5-8 items)
- characters: Array con 3-5 objetos de personaje, CADA UNO con:
  * name: Nombre único y memorable
  * description: Descripción física detallada para generar imágenes
  * role: Uno de ['protagonist', 'antagonist', 'helper', 'mentor']
  * personality: Rasgos de personalidad detallados
  * lesson: Qué enseña este personaje sobre "${options.specificTopic}"
  * emoji: Un emoji para este personaje
  * specialAbility: Un poder o habilidad especial relacionado con "${options.specificTopic}"
- scenes: Array con 5-6 objetos de escena ELABORADAS sobre "${options.specificTopic}", CADA UNO con:
  * sequenceNumber: 1, 2, 3, etc.
  * title: Título descriptivo de la escena
  * description: Descripción MUY DETALLADA (150-250 palabras) incluyendo: (1) qué personajes aparecen y qué están haciendo, (2) colores específicos y elementos visuales, (3) emociones y expresiones faciales, (4) ambiente y ubicación con detalles sobre "${options.specificTopic}", (5) detalles interesantes del fondo. ESTA SERÁ USADA PARA GENERAR IMÁGENES - debe ser lo suficientemente descriptiva para que se pueda dibujar sin ambigüedad
  * dialogue: Array de 2-4 intercambios de diálogo educativo sobre "${options.specificTopic}" (al menos 2)
  * moralLesson: Qué aprendemos en esta escena sobre "${options.specificTopic}"
  * educationalConcept: Valor educativo importante
  * sceneEmoji: Emoji para esta escena
- conclusion: Conclusión de la historia (80-150 palabras, más elaborada)
- funFact: Un hecho interesante verificable relacionado con "${options.specificTopic}"
- vocabulary: Array con 5-8 palabras de vocabulario RELACIONADAS CON "${options.specificTopic}", CADA UNO con:
  * word: La palabra
  * definition: Definición simple pero completa
  * exampleSentence: Oración usando la palabra
  * relatedWords: Array de 2-3 palabras relacionadas
- ageRecommendation: Grupo de edad ('4-6', '6-9', o '9-12')

REQUISITOS ESPECIALES:
- La historia DEBE estar conceptualmente centrada en "${options.specificTopic}"
- Las descripciones de escenas deben ser VISUALES y DETALLADAS para que puedan convertirse en imágenes
- Incluye descripciones de colores, formas, emociones y elementos del entorno
- Los diálogos deben ser naturales y enseñar sobre "${options.specificTopic}" de forma entretenida
- Asegúrate que la historia tenga un arco narrativo completo donde "${options.specificTopic}" sea central

RESPONDE SOLO CON JSON VÁLIDO QUE COINCIDA CON ESTOS CAMPOS.
`;
  }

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
          type: 'image',
          source: {
            type: 'url',
            url: imageDataUrl,
          },
        },
      ],
    },
  ];

  try {
    const story = await chatCompletionJSON<StoryJSON>(messages, {
      model: 'openai/gpt-4o',
      responseFormat: {
        type: 'json_schema',
        jsonSchema: STORY_JSON_SCHEMA,
      },
      maxTokens: 2500,
      temperature: 0.85,
    });

    // Validate minimum structure
    if (!story.title || !story.scenes || story.scenes.length === 0) {
      throw new Error('Incomplete AI response');
    }

    // Ensure all required fields are present
    const completeStory: StoryJSON = {
      title: story.title || 'Untitled Story',
      titleEmoji: story.titleEmoji || '📖',
      theme: story.theme || modoMagico,
      educationalMode: story.educationalMode || modoMagico,
      description: story.description || 'A magical educational story',
      detectedElements: story.detectedElements || [],
      characters: (story.characters || []).map(c => ({
        name: c.name || 'Character',
        description: c.description || 'A mysterious character',
        role: c.role || 'helper',
        personality: c.personality || 'kind and helpful',
        lesson: c.lesson || 'Learn from this character',
        emoji: c.emoji || '🧑',
        specialAbility: c.specialAbility || 'wisdom',
      })),
      scenes: (story.scenes || []).map(s => ({
        sequenceNumber: s.sequenceNumber || 1,
        title: s.title || 'A moment in the story',
        description: s.description || 'Something happens',
        dialogue: s.dialogue || [{ character: 'Unknown', text: 'Hello' }],
        moralLesson: s.moralLesson || 'Learn something valuable',
        educationalConcept: s.educationalConcept || 'Knowledge',
        sceneEmoji: s.sceneEmoji || '✨',
      })),
      conclusion: story.conclusion || 'And they lived happily ever after, having learned an important lesson.',
      funFact: story.funFact || 'Did you know? Learning through stories is fun!',
      vocabulary: (story.vocabulary || []).map(v => ({
        word: v.word || 'word',
        definition: v.definition || 'a meaningful term',
        exampleSentence: v.exampleSentence || 'This is an example.',
        relatedWords: v.relatedWords || ['related', 'similar'],
      })),
      ageRecommendation: story.ageRecommendation || '6-9',
    };

    // Sanitize content
    await sanitizeStoryForChildren(completeStory);

    return {
      ...completeStory,
      educationalMode: modoMagico,
      theme: modoMagico,
      safetyChecked: true,
    };
  } catch (error) {
    console.error('Error generating story:', error);
    if (maxRetries > 0) {
      console.log(`Retrying... (${maxRetries} attempts left)`);
      return generateMagicStory(imageDataUrl, modoMagico, options, maxRetries - 1);
    }
    throw error;
  }
}

// ============================================================================
// SANITIZATION: REMOVE PROHIBITED CONTENT
// ============================================================================

const FORBIDDEN_PATTERNS = [
  /\b(death|muerte|muere|muerto|kill|matar|die)\b/gi,
  /\b(war|guerra|fight|pelea|violence|violencia|weapon|arma|gun|pistola|bomb|bomba)\b/gi,
  /\b(drug|droga|alcohol|smoke|fumar|cigarro)\b/gi,
  /\b(sex|sexo|porn|porno)\b/gi,
  /\b(hate|odio|racist|discrimin|xenofob)\b/gi,
];

export async function sanitizeStoryForChildren(story: StoryJSON): Promise<void> {
  const sanitize = (text: string): string => {
    let result = text;
    for (const pattern of FORBIDDEN_PATTERNS) {
      result = result.replace(pattern, '***');
    }
    return result;
  };

  story.title = sanitize(story.title);
  if (story.description) story.description = sanitize(story.description);
  story.conclusion = sanitize(story.conclusion);
  if (story.funFact) story.funFact = sanitize(story.funFact);

  for (const character of story.characters) {
    character.name = sanitize(character.name);
    character.description = sanitize(character.description);
    if (character.personality) character.personality = sanitize(character.personality);
    if (character.lesson) character.lesson = sanitize(character.lesson);
    if (character.specialAbility) character.specialAbility = sanitize(character.specialAbility);
  }

  for (const scene of story.scenes) {
    scene.title = sanitize(scene.title);
    scene.description = sanitize(scene.description);
    if (scene.moralLesson) scene.moralLesson = sanitize(scene.moralLesson);
    if (scene.educationalConcept) scene.educationalConcept = sanitize(scene.educationalConcept);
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
      if (item.exampleSentence) item.exampleSentence = sanitize(item.exampleSentence);
      if (item.relatedWords) {
        item.relatedWords = item.relatedWords.map(word => sanitize(word));
      }
    }
  }

  // Mirror vocabulary to vocabularyList for compatibility
  if (story.vocabulary && !story.vocabularyList) {
    story.vocabularyList = story.vocabulary;
  }
}

// ============================================================================
// CANVAS EXPORT HELPER
// ============================================================================

export async function exportCanvasAsImage(
  canvas: HTMLCanvasElement,
  format: 'png' | 'jpeg' = 'png',
  quality: number = 0.95
): Promise<string> {
  return canvas.toDataURL(
    format === 'jpeg' ? 'image/jpeg' : 'image/png',
    quality
  );
}
