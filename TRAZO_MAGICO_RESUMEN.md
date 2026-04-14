# Trazo Mágico: Resumen Ejecutivo y Diagramas

## Descripción de 1 Párrafo

**Trazo Mágico** es una plataforma educativa que transforma dibujos infantiles en historias formativas personalizadas. Un niño dibuja una escena, elige un modo de aprendizaje (Ciencia 🔬, Historia 📖, Valores 💖), y nuestro sistema convierte el dibujo en una narrativa interactiva con personajes, escenas educativas y conceptos pedagógicos embebidos. Reutiliza toda la infraestructura de captura de tinta del Ink Playground existente, integrando visión por IA (GPT-4o) para análisis y un renderer minimalista estilo "libro de cuentos" para presentación.

---

## Tabla Comparativa: Ink Playground vs Trazo Mágico

| Aspecto | Ink Playground | Trazo Mágico |
|---------|----------------|--------------|
| **Propósito** | Lienzo general + herramientas | Educación infantil narrativa |
| **Usuarios** | Cualquier edad | 4-12 años |
| **Herramientas** | Pen, Eraser, Pan, Select, Colores RGB, Múltiples grosores | Pen sólo, 4 colores primarios, 3 grosores |
| **Output** | Elementos dibujados + formas | Historias educativas estructuradas |
| **IA Utilizada** | Reconocimiento de escritura handwriting, generación de imágenes | Visión (GPT-4o/Gemini), texto narrativo |
| **UI Complejidad** | Avanzada (múltiples menús) | Simplificada (infantil) |
| **Dificultad implementación** | Ya existe | ~5-6 semanas MVP |

---

## Flujo de Datos Detallado

### 1. **Captura de Trazos** (Reutilizado)
```
┌─────────────────────────────────────────────────────────────┐
│                    LIENZO (InkCanvas)                        │
│                                                              │
│  Niño dibuja con dedo/lápiz                                 │
│         │                                                    │
│         ▼                                                    │
│  pointer events (touch/mouse)                               │
│         │                                                    │
│         ▼                                                    │
│  StrokeBuilder.addPoint()                                   │
│  - Acumula puntos (x, y, time, pressure)                    │
│  - Valida distancia mínima entre puntos                     │
│         │                                                    │
│         ▼                                                    │
│  Stroke { inputs[], brush: {color, size} }                  │
│  - Renderizado en vivo en overlay canvas                    │
│         │                                                    │
│         ▼                                                    │
│  finishedStrokesRef.current = [...]                         │
└─────────────────────────────────────────────────────────────┘
```

### 2. **Exportación de Imagen** (NUEVO)
```
┌──────────────────────────────────────────────────────────┐
│  Usuario presiona: "✨ ¡Hacer Magia!"                     │
│         │                                                │
│         ▼                                                │
│  exportCanvasAsImage(canvas, 'png')                      │
│         │                                                │
│         ▼                                                │
│  canvas.toDataURL('image/png')                           │
│  Retorna: "data:image/png;base64,iVBORw0KGgo..."        │
│         │                                                │
│         ▼                                                │
│  imageDataUrl (base64 ~500KB-2MB)                        │
└──────────────────────────────────────────────────────────┘
```

### 3. **Envío a IA + Prompting** (NUEVO)
```
┌─────────────────────────────────────────────────────────────┐
│  generateMagicStory(imageDataUrl, modoMagico)               │
│                                                             │
│  Construye: ChatMessage[] = [                              │
│    {                                                        │
│      role: 'system',                                        │
│      content: "Eres narrador educativo infantil.           │
│                REGLAS_SEGURIDAD + MODO_INSTRUCCIONES"      │
│    },                                                       │
│    {                                                        │
│      role: 'user',                                          │
│      content: [                                             │
│        { type: 'text', 'Crea historia educativa...' },     │
│        { type: 'image_url', url: imageDataUrl }            │
│      ]                                                      │
│    }                                                        │
│  ]                                                          │
│         │                                                  │
│         ▼                                                  │
│  OpenRouter API                                           │
│  POST https://openrouter.ai/api/...                      │
│  Model: openai/gpt-4o-vision (o google/gemini-2.0-flash)  │
│  Max tokens: 2500                                         │
│  Temperature: 0.85 (criativo pero consistente)            │
│         │                                                  │
│         ▼                                                  │
│  Respuesta JSON estructurada:                             │
│  {                                                         │
│    "title": "Luna y los Astronautas",                      │
│    "theme": "ciencia",                                     │
│    "detectedElements": ["cohete", "luna", "estrellas"],   │
│    "characters": [{...}, {...}],                           │
│    "scenes": [{...}, {...}],                               │
│    "conclusion": "...",                                    │
│    "funFact": "La gravedad...",                            │
│    "vocabulary": [{...}],                                  │
│    "ageRecommendation": "6-9"                              │
│  }                                                         │
└─────────────────────────────────────────────────────────────┘
```

### 4. **Renderización de Historia** (NUEVO)
```
┌───────────────────────────────────────────────────────────┐
│  StoryJSON → StoryBookViewer (React Component)            │
│                                                           │
│  ┌─────────────────────────────────────────────┐         │
│  │          Enc​abezado                         │         │
│  │  "Luna y los Astronautas" + Modo 🔬        │         │
│  └─────────────────────────────────────────────┘         │
│                                                           │
│  ┌─────────────────────────────────────────────┐         │
│  │  Escena 1/5: El Despegue                   │         │
│  │  🚀 Emoji + animación                      │         │
│  │                                             │         │
│  │  "El cohete está listo para despegar..."   │         │
│  │  [fade-in animation]                        │         │
│  │                                             │         │
│  │  Astronauta: "¿Sabes qué es la gravedad?"  │         │
│  │  Luna: "La fuerza que nos mantiene..."     │         │
│  │  [slide-in animation]                      │         │
│  │                                             │         │
│  │  📌 Concepto: Velocidad de escape 11.2 km/s           │
│  │  ✨ Lección: Sin gravedad, no hay órbita   │         │
│  └─────────────────────────────────────────────┘         │
│                                                           │
│  ┌─────────────────────────────────────────────┐         │
│  │  Botones Navegación                         │         │
│  │  ← Anterior | Escena 1/5 | Siguiente →    │         │
│  │  👥 Personajes | 📚 Palabras | 💡 Dato    │         │
│  └─────────────────────────────────────────────┘         │
│                                                           │
│  ┌─────────────────────────────────────────────┐         │
│  │  Galería de Personajes (al presionar 👥)   │         │
│  │  🦸 Luna (Mentor)                          │         │
│  │  "Sé todo sobre el universo..."             │         │
│  │                                             │         │
│  │  🚀 Astronauta (Protagonista)              │         │
│  │  "Quiero explorar las estrellas..."        │         │
│  └─────────────────────────────────────────────┘         │
└───────────────────────────────────────────────────────────┘
```

---

## Componentes Clave del Sistema

### A. Módulos Reutilizados (Sin cambios)

```typescript
// Captura de trazos
src/input/StrokeBuilder.ts
src/canvas/InkCanvas.tsx
src/canvas/StrokeRenderer.ts

// Gestión de estado
src/state/useUndoRedo.ts

// Integración con IA
src/ai/OpenRouterService.ts
```

### B. Módulos Nuevos (Trazo Mágico)

```typescript
// Lógica de narrativa educativa
src/services/MagicStoryService.ts
  ├─ generateMagicStory()
  ├─ sanitizeStoryForChildren()
  └─ exportCanvasAsImage()

// Componentes UI
src/components/TrazoMagicoToolbar.tsx         # UI Toolbar
src/components/storybook/
  ├─ StoryBookViewer.tsx                      # Contenedor principal
  ├─ StorySceneRenderer.tsx                   # Renderiza escenas
  ├─ StoryCharacterGallery.tsx                # Galería de personajes
  └─ VocabularyPanel.tsx                      # Palabras clave

// App principal
src/TrazoMagicoApp.tsx                        # Orquestación
```

### C. Conexión con Infraestructura Existente

```
┌──────────────────────────────────┐
│  TrazoMagicoApp (NEW)            │
└────────┬─────────────────────────┘
         │
         ├─→ InkCanvas.tsx (REUTILIZADO)
         │   └─→ StrokeBuilder.ts
         │   └─→ StrokeRenderer.ts
         │
         ├─→ MagicStoryService.ts (NUEVO)
         │   └─→ OpenRouterService.ts (REUTILIZADO)
         │
         └─→ StoryBookViewer.tsx (NUEVO)
             └─→ StorySceneRenderer.tsx
             └─→ StoryCharacterGallery.tsx

Storage: localStorage (REUTILIZADO)
```

---

## Diferencias de Prompting por Modo

### 🔬 CIENCIA
- **Concepto Principal:** Exploración de fenómenos naturales
- **Personajes Típicos:** Profesor/asistente, animal/objeto animado
- **Estructura:** Presentación de problema → Experimento → Conclusión científica
- **Vocabulario:** Términos técnicos (velocidad, gravedad, especie, célula)
- **Dato Curioso:** Hecho verificable y sorprendente
- **Ejemplo:** Dibujo de árbol → Historia sobre fotosíntesis

### 📖 HISTORIA
- **Concepto Principal:** Viaje a través del tiempo/culturas
- **Personajes Típicos:** Guerrero, Rey, Descubridor, Aldeano
- **Estructura:** Contexto histórico → Conflicto → Resolución histórica
- **Vocabulario:** Términos culturales (reino, emperador, civilización)
- **Dato Curioso:** Evento o costumbre histórica real
- **Ejemplo:** Dibujo de castillo → Historia medieval de defensa

### 💖 VALORES
- **Concepto Principal:** Dilema moral → Resolución ética
- **Personajes Típicos:** Protagonista + Antagonista (con redención posible)
- **Estructura:** Conflict Personal → Aprendizaje → Transformación
- **Vocabulario:** Términos emocionales/morales (amistad, honestidad, coraje)
- **Dato Curioso:** Ejemplo de aplicación en vida real
- **Ejemplo:** Dibujo de dos niños → Historia sobre superar diferencias

---

## Seguridad para Menores (Content Policy)

### 1. Filtrado de Contenido
```typescript
// Palabras prohibidas automáticamente reemplazadas
const FORBIDDEN_PATTERNS = [
  /muerte|war|violencia|arma|gun/gi,
  /drug|alcohol|smoke/gi,
  /sex|porn/gi,
  /hate|racist|discrimin/gi,
];
```

### 2. Validación de Edad
```typescript
// La IA detecta automáticamente edad recomendada
if (story.ageRecommendation === '4-6') {
  // Lenguaje muy simple, sin conflictos complejos
  // Máximo 2 líneas por diálogo
}
```

### 3. Sanitización de Respuesta
```typescript
// Cada campo de texto es escaneado post-IA
// Si contiene patrones prohibidos, se reemplazan
await sanitizeStoryForChildren(story);
```

### 4. Monitoreo (Opcional)
```typescript
// Agregar logs de llamadas a IA para auditoría
console.log({
  timestamp: new Date(),
  mode: modoMagico,
  ageRecommendation: story.ageRecommendation,
  inputImageSize: imageDataUrl.length,
  // NO guardar imagen real
});
```

---

## Matriz de Tecnologías

| Componente | Tecnología | Razón |
|-----------|-----------|-------|
| **Captura de Trazos** | HTML5 Canvas + Pointer Events | Nativo, bajo latency, multiplataforma |
| **Renderizado 2D** | Canvas 2D Context | Rápido, integrado, sin deps |
| **Visión por IA** | OpenRouter + GPT-4o | Cobertura de plugins, fallback a Gemini |
| **Generación JSON** | JSON Schema en OpenRouter | Respuestas estructuradas, sin parse errors |
| **State Management** | React Hooks + localStorage | Simple, escalable para este scope |
| **UI Components** | React + CSS Grid/Flex | Responsive, animaciones suaves |
| **Persistencia** | localStorage | Offline-first, suficiente para MVP |
| **Internacionalización** | Hardcoded español (extensible) | MVP, puede localizarse después |

---

## Especificaciones de Performance

### Benchmarks Objetivo

| Métrica | Target | Notas |
|---------|--------|-------|
| **Tiempo captura de trazo** | <16ms latency | 60 FPS painting |
| **Exportación canvas** | <500ms | PNG base64 encoding |
| **Call a IA** | 4-8 segundos | Incluye latencia de red |
| **Renderizado StoryBook** | <100ms | Fade-in animations |
| **Tamaño bundle** | <150KB incremental | Sobre Ink Playground |

### Optimizaciones

```typescript
// 1. Memoización de componentes costosos
const StorySceneRenderer = React.memo(({ scene }) => {
  return <div>...</div>;
});

// 2. Lazy loading de historias
const StoryBookViewer = React.lazy(() => import('./StoryBookViewer'));

// 3. Debounce en cambios de color
const handleColorChange = useCallback(
  debounce((color) => setUIState(...), 200),
  []
);
```

---

## Requisitos No-Funcionales

### 1. Accesibilidad (WCAG 2.1 AA)
- ✅ Botones con aria-labels suficientes
- ✅ Contraste color ≥ 4.5:1
- ✅ Tamaño mínimo texto 16px (móvil)
- ✅ Soporte teclado (Tab, Enter)

### 2. Responsividad
- ✅ Desktop (1920px+)
- ✅ Tablet (768px-1024px)
- ✅ Móvil (320px-767px)
- ✅ Orientación: Portrait + Landscape

### 3. Cross-Browser
- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ iOS Safari 14+

### 4. GDPR/Privacy
- ⚠️ NO guardar imágenes de niños
- ⚠️ NO guardar metadata personalmente identificable
- ✅ localStorage solo (sin servidor)
- ✅ Borrar automático en 30 días (si se implementa backend)

---

## Roadmap de 6 Semanas (MVP)

### Semana 1: Fundación
- [ ] Crear `MagicStoryService.ts` con prompts
- [ ] Configurar JSON schema en OpenRouter
- [ ] Testing inicial de prompts

### Semana 2: UI Toolbar
- [ ] Implementar `TrazoMagicoToolbar`
- [ ] Selector de colores/grosores simplificado
- [ ] Integración con UseUndoRedo

### Semana 3: Canvas Export
- [ ] `exportCanvasAsImage()` función
- [ ] InkCanvas ref management
- [ ] Testing visual export

### Semana 4: StoryBook UI
- [ ] `StoryBookViewer.tsx` contenedor
- [ ] `StorySceneRenderer.tsx` escenas
- [ ] Navegación entre escenas

### Semana 5: Componentes Finales
- [ ] `StoryCharacterGallery.tsx`
- [ ] `VocabularyPanel.tsx`
- [ ] Animaciones CSS

### Semana 6: Polish & Testing
- [ ] Testing E2E (diferentes dibujos, modos)
- [ ] Responsive design mobile/tablet
- [ ] Sanitización y seguridad
- [ ] Deployment prep

---

## Estimación de Esfuerzo

| Tarea | Horas | Persona |
|-------|-------|---------|
| Prompting system | 8 | Backend/IA |
| UI Toolbar | 4 | Frontend |
| Canvas export | 2 | Frontend |
| StoryBook components | 12 | Frontend |
| Animations/CSS | 8 | Frontend |
| Testing manual | 6 | QA |
| Bug fixes/polish | 8 | Team |
| **TOTAL** | **~48h** | **1 dev fulltime** |

**Estimación:** 1 desarrollador fullstack, 6 semanas (5 días, 8h/día).

---

## Tabla de Comparación: Diagrama de Arquitectura

```
ANTES (Ink Playground):
┌─────────────────────────────┐
│    App.tsx (1259 líneas)     │  ← Multipropósito
│  - Pen/Eraser/Pan/Select   │
│  - Color/Size controls      │
│  - 15+ Element types        │
│  - Undo/Redo                │
│  - Disambiguation menu      │
└──────────────┬──────────────┘
               │
        ┌──────▼───────┐
        │  InkCanvas   │
        │  (1564 L)    │
        └──────────────┘

AHORA (Trazo Mágico):
┌──────────────────────────────┐
│  TrazoMagicoApp.tsx          │  ← Simplificado
│  - Solo pen tool             │
│  - 4 colores                 │
│  - 3 modos educativos        │
│  - Undo/Redo                 │
└────────┬──────────┬──────────┘
         │          │
    ┌────▼──┐  ┌────▼──────────────┐
    │Canvas │  │ MagicStoryService │ ← NUEVO
    └────────┘  │  (importa         │
                │   OpenRouter)     │
                └────┬─────────────┘
                     │
                     ▼
                ┌──────────────┐
                │ StoryBook UI │ ← NUEVO
                └──────────────┘
```

---

## FAQ Técnico

### P: ¿Qué pasa si la IA devuelve JSON malformado?
**R:** Hay reintentos automáticos (hasta 2 veces) y manejo de errores con toast de error.

### P: ¿Cómo funciona offline?
**R:** MVP solo online (requiere OpenRouter). Versión offline requeriría modelo local (inferencia en dispositivo).

### P: ¿Se guardan los dibujos/historias?
**R:** localStorage solo (temporal). Backend de persistencia es Feature #2.

### P: ¿Cómo escala a múltiples idiomas?
**R:** Prompts system ya está preparado. Solo cambiar strings en constantes.

### P: ¿Qué ocurre con imágenes muy grandes?
**R:** Canvas se redimensiona automáticamente; OpenRouter tiene límites (típicamente <20MB base64).

### P: ¿Cómo es la experiencia en tablets?
**R:** Touch events funcionan igual que mouse. Toolbar responsive en grid flex.

---

## Conclusión

**Trazo Mágico** es una aplicación educativa clara y bien definida que aprovecha toda la infraestructura existente del Ink Playground sin necesidad de modificaciones disruptivas. El sistema es:

✅ **Escalable:** Fácil agregar modos, personajes, conceptos  
✅ **Seguro:** Filtrado integrado de contenido  
✅ **Performante:** Reutiliza componentes optimizados  
✅ **Implementable:** ~6 semanas, 1 dev fullstack  
✅ **Extensible:** Preparado para audio, AR, multiplayer en futuro  

El diferencial es usar **visión por IA** para entender dibujos infantiles y transformarlos en narrativas educativas estructuradas, manteniendo simplicidad UI y seguridad de contenido como pilares.

---

## Documentos Relacionados

1. 📄 **TRAZO_MAGICO_ARQUITECTURA.md** - Análisis arquitectónico detallado (secciones 1-8)
2. 📄 **TRAZO_MAGICO_IMPLEMENTACION.md** - Código listo para usar, paso-a-paso
3. 📄 **Este documento** - Resumen visua y ejecutivo
