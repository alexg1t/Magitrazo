# Trazo Mágico: Guía de Integración en Ink Playground

## 📋 Checklist de Archivos

### ARCHIVOS A CREAR (10 nuevos)

- [ ] `src/services/MagicStoryService.ts` — Servicio de narrativa educativa
- [ ] `src/components/TrazoMagicoToolbar.tsx` — Toolbar simplificada
- [ ] `src/components/TrazoMagicoToolbar.css` — Estilos toolbar
- [ ] `src/components/storybook/StoryBookViewer.tsx` — Contenedor principal
- [ ] `src/components/storybook/StoryBookViewer.css` — Estilos storybook
- [ ] `src/components/storybook/StorySceneRenderer.tsx` — Renderiza escenas
- [ ] `src/components/storybook/StorySceneRenderer.css` — Estilos escenas
- [ ] `src/components/storybook/StoryCharacterGallery.tsx` — Galería personajes
- [ ] `src/components/storybook/StoryCharacterGallery.css` — Estilos personajes
- [ ] `src/TrazoMagicoApp.tsx` — App principal (alternativa a App.tsx)
- [ ] `src/TrazoMagicoApp.css` — Estilos app

### ARCHIVOS EXISTENTES A MODIFICAR (3 cambios mínimos)

- [ ] `package.json` — Sin cambios (deps ya existen)
- [ ] `.env.example` — Agregar comentario doc
- [ ] `vite.config.ts` — Sin cambios requeridos
- [ ] Resto de `src/` — **SIN CAMBIOS** (máxima compatibilidad)

### ARCHIVOS EXISTENTES A REUTILIZAR (sin modificar)

```
src/input/StrokeBuilder.ts         ✅ Uso tal cual
src/canvas/InkCanvas.tsx           ✅ Uso tal cual (necesita ref)
src/canvas/StrokeRenderer.ts       ✅ Auto-reutilizado
src/types/brush.ts                 ✅ Uso para colores
src/types/primitives.ts            ✅ Uso para tipos
src/state/useUndoRedo.ts           ✅ Uso tal cual
src/ai/OpenRouterService.ts        ✅ Uso tal cual (vision API)
```

---

## 📁 Estructura de Directorios Después

```
src/
├── App.tsx                              ← ORIGINAL (no tocar)
├── App.css
├── TrazoMagicoApp.tsx                   ← NUEVO (alternativa app)
├── TrazoMagicoApp.css                   ← NUEVO
├── main.tsx                             ← Sin cambios
├── index.css                            ← Sin cambios
│
├── canvas/                              ← Sin cambios
│   ├── InkCanvas.tsx
│   ├── StrokeRenderer.ts
│   ├── ViewportManager.ts
│   └── ...
│
├── input/                               ← Sin cambios
│   └── StrokeBuilder.ts
│
├── types/                               ← Sin cambios
│   ├── brush.ts
│   ├── primitives.ts
│   └── elements.ts
│
├── state/                               ← Sin cambios
│   └── useUndoRedo.ts
│
├── ai/                                  ← Sin cambios
│   └── OpenRouterService.ts
│
├── services/                            ← YA EXISTE
│   ├── MagicStoryService.ts             ← NUEVO
│   ├── compositing.ts
│   ├── FalAiService.ts
│   ├── GeminiImageService.ts
│   └── stylePresets.ts
│
├── components/                          ← NUEVA CARPETA
│   ├── TrazoMagicoToolbar.tsx           ← NUEVO
│   ├── TrazoMagicoToolbar.css           ← NUEVO
│   ├── storybook/                       ← NUEVA SUBCARPETA
│   │   ├── StoryBookViewer.tsx          ← NUEVO
│   │   ├── StoryBookViewer.css          ← NUEVO
│   │   ├── StorySceneRenderer.tsx       ← NUEVO
│   │   ├── StorySceneRenderer.css       ← NUEVO
│   │   ├── StoryCharacterGallery.tsx    ← NUEVO
│   │   └── StoryCharacterGallery.css    ← NUEVO
│   │
│   └── (componentes anteriores aquí, sin cambios)
│
├── recognition/                         ← Sin cambios
├── elements/                            ← Sin cambios
├── tools/                               ← Sin cambios
└── assets/                              ← Sin cambios
```

---

## 🔧 Guía de Implementación por Archivo

### 1. CREAR: `src/services/MagicStoryService.ts`

**¿Por qué?** Contiene toda la lógica de narrativa educativa + prompting.

**Imports necesarios:**
```typescript
import { chatCompletionJSON, type ChatMessage } from '../ai/OpenRouterService';
// ↑ Reutiliza servicio existente
```

**Propósito:**
- Definir tipos `StoryJSON`, `StoryScene`, `StoryCharacter`
- Prompts por modo (ciencia, historia, valores)
- Función `generateMagicStory()`
- Sanitización de contenido

**Ver:** Sección III-Paso 1 en `TRAZO_MAGICO_IMPLEMENTACION.md`

---

### 2. CREAR: `src/components/TrazoMagicoToolbar.tsx`

**¿Por qué?** UI simplificada infantil, reemplaza toolbar complex de Ink Playground.

**Props:**
```typescript
interface TrazoMagicoToolbarProps {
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
```

**Exports:**
```typescript
export { TrazoMagicoToolbar };
export type { TrazoColor, ModoMagico };
```

**Ver:** Sección III-Paso 2 en `TRAZO_MAGICO_IMPLEMENTACION.md`

---

### 3. CREAR: `src/components/TrazoMagicoToolbar.css`

**¿Por qué?** Estilos de toolbar (colores vibrantes, animaciones).

**Clases CSS:**
```css
.trazo-toolbar
.color-btn, .color-btn.active
.size-btn, .size-btn.active
.modo-btn, .modo-btn.active
.btn-primary, .btn-secondary
```

**Ver:** Sección III-Paso 2 (CSS) en `TRAZO_MAGICO_IMPLEMENTACION.md`

---

### 4. CREAR DIRECTORIO: `src/components/storybook/`

```bash
mkdir -p src/components/storybook
```

---

### 5. CREAR: `src/components/storybook/StorySceneRenderer.tsx`

**¿Por qué?** Renderiza una escena individual de la historia.

**Props:**
```typescript
interface StorySceneRendererProps {
  scene: StoryScene;
}
```

**Responsabilidades:**
- Mostrar título + emoji escena
- Descripción narrativa (fade-in)
- Diálogos (slide-in)
- Badge de concepto educativo
- Lección moral

**Ver:** Sección III-Paso 4 en `TRAZO_MAGICO_IMPLEMENTACION.md`

---

### 6. CREAR: `src/components/storybook/StoryBookViewer.tsx`

**¿Por qué?** Contenedor principal de visualización de historias.

**Props:**
```typescript
interface StoryBookViewerProps {
  story: StoryJSON;
  onBack: () => void;
}
```

**State:**
```typescript
const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
const [showCharacters, setShowCharacters] = useState(false);
const [showVocabulary, setShowVocabulary] = useState(false);
```

**Estructura:**
- Header (título, botón atrás)
- Main (escena actual OR galería OR vocabulario)
- Footer (navegación entre escenas)
- Sidebar (botones contextuales)

**Ver:** Sección IV-Componente StoryBookViewer.tsx en `TRAZO_MAGICO_ARQUITECTURA.md`

---

### 7. CREAR: `src/components/storybook/StoryCharacterGallery.tsx`

**¿Por qué?** Mostrar personajes de la historia.

**Props:**
```typescript
interface StoryCharacterGalleryProps {
  characters: StoryCharacter[];
  onClose: () => void;
}
```

**Features:**
- Tarjetas por personaje
- Emoji + nombre + descripción
- Rol color-coded
- Lección del personaje

---

### 8. CREAR: `src/components/storybook/StoryCharacterGallery.tsx` (duplicado intencional)

Aquí agregarías `VocabularyPanel.tsx`:

```typescript
interface VocabularyPanelProps {
  vocabulary?: Array<{
    word: string;
    definition: string;
  }>;
  onClose: () => void;
}
```

---

### 9. CREAR: `src/TrazoMagicoApp.tsx`

**¿Por qué?** App principal alternativa a `App.tsx` (que permanece intacto).

**Estructura:**
```typescript
// Estado UI
interface TrazoMagicoUIState {
  currentColor: TrazoColor;
  currentSize: number;
  modoMagico: ModoMagico;
  showStoryUI: boolean;
  isProcessing: boolean;
  generatedStory: StoryJSON | null;
  error: string | null;
}

// Hooks
const [uiState, setUIState] = useState<TrazoMagicoUIState>(...);
const { current, set, undo, canUndo } = useUndoRedo(createEmptyNote());

// Callbacks
const handleMagicize = useCallback(async () => {
  // 1. Exportar canvas
  // 2. Llamar generateMagicStory()
  // 3. Mostrar StoryBookViewer
}, [...]);

const handleNewDrawing = useCallback(() => {
  // Reset
}, [...]);

// Render
return (
  <div className="trazo-magico-app">
    {!uiState.showStoryUI ? (
      <>
        <TrazoMagicoToolbar {...props} />
        <InkCanvas {...props} ref={canvasRef} />
      </>
    ) : (
      <StoryBookViewer story={...} onBack={...} />
    )}
  </div>
);
```

**Imports clave:**
```typescript
import { TrazoMagicoToolbar } from './components/TrazoMagicoToolbar';
import { StoryBookViewer } from './components/storybook/StoryBookViewer';
import { InkCanvas } from './canvas/InkCanvas';
import { generateMagicStory, exportCanvasAsImage } from './services/MagicStoryService';
import { useUndoRedo } from './state/useUndoRedo';
import { createEmptyNote } from './types';
```

**Ver:** Sección III-Paso 4 (App.tsx) en `TRAZO_MAGICO_IMPLEMENTACION.md`

---

### 10. CREAR: `src/TrazoMagicoApp.css`

**Clases:**
```css
.trazo-magico-app { display: flex; flex-direction: column; }
.error-banner { background: #FF5252; color: white; }
.canvas-container { flex: 1; }
```

**Ver:** Sección III-Paso 4 (CSS) en `TRAZO_MAGICO_IMPLEMENTACION.md`

---

## 📝 Cambios en Archivos Existentes

### NO MODIFICAR `src/App.tsx`

**Razón:** Mantener compatibilidad total. `App.tsx` es la "app general", `TrazoMagicoApp.tsx` es la app educativa.

**Punto de entrada:** Cambiar en `src/main.tsx` si deseas usar Trazo Mágico como app por defecto (opcional).

### Opcional: `src/main.tsx`

**Original:**
```typescript
import App from './App.tsx';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

**Para Trazo Mágico:**
```typescript
// Opción A: Usar TrazoMagicoApp como app por defecto
import TrazoMagicoApp from './TrazoMagicoApp.tsx';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <TrazoMagicoApp />
  </React.StrictMode>,
);

// Opción B: Mantener App.tsx, agregar route handler
// (requiere React Router, no incluído en este MVP)
```

**Recomendación:** Mantener `src/main.tsx` original durante desarrollo. Crear ruta `/trazo-magico` después si tienes router.

---

## 🔑 Variables de Entorno

**En `.env.example`, agregar comentario (sin cambiar valores):**

```env
# Existing (ya debe estar)
INK_OPENROUTER_API_KEY=your-key
INK_RECOGNITION_API_URL=http://localhost:8080

# Nuevas (opcionales para Trazo Mágico)
# VITE_TRAZO_MAGICO_MIN_AGE=4
# VITE_TRAZO_MAGICO_MAX_AGE=12
# VITE_TRAZO_MAGICO_SAFETY_FILTER=true
```

**En `.env.local` (desarrollo):**

```env
INK_OPENROUTER_API_KEY=sk-your-actual-key
VITE_TRAZO_MAGICO_SAFETY_FILTER=true
```

---

## 🚀 Comandos de Ejecución

### Development

```bash
cd /c/Users/aovks/OneDrive/Escritorio/ink-ai-hack-playground

# Terminal 1: Desarrollo
npm run dev
# Opens http://localhost:5173

# Si quieres usar TrazoMagicoApp:
# Cambiar main.tsx a:
# import TrazoMagicoApp from './TrazoMagicoApp.tsx';
```

### Build

```bash
npm run build
npm run preview  # Probar producción localmente
```

---

## 🧪 Testing Checklist

### Test 1: Captura de Trazos
- [ ] Abrir TrazoMagicoApp
- [ ] Dibujar en canvas con pen, colores funcionan
- [ ] Botón Deshacer funciona
- [ ] Diferentes grosores visibles

### Test 2: Selección de Modo
- [ ] Seleccionar 🔬 Ciencia
- [ ] Seleccionar 📖 Historia
- [ ] Seleccionar 💖 Valores
- [ ] Estado persiste en UI

### Test 3: Generación de Historia
- [ ] Dibujar algo simple (círculo, línea)
- [ ] Presionar "✨ ¡Magia!"
- [ ] Esperar 5-10 segundos
- [ ] Verificar que aparece StoryBookViewer

### Test 4: StoryBook Navigation
- [ ] Ver escena 1/5
- [ ] Botón Siguiente funciona (próxima escena)
- [ ] Botón Anterior funciona (escena anterior)
- [ ] Botón Anterior desactivado en escena 1

### Test 5: Galería de Personajes
- [ ] Presionar botón 👥 Personajes
- [ ] Ver tarjetas de personajes
- [ ] Emojis y roles visibles
- [ ] Presionar botón cerrar (×)

### Test 6: Panel de Vocabulario
- [ ] Presionar botón 📚 Palabras
- [ ] Ver lista de palabras + definiciones
- [ ] Presionar cerrar

### Test 7: Nuevo Dibujo
- [ ] En StoryBook, presionar "← Volver al lienzo"
- [ ] Vuelve al canvas
- [ ] Presionar "📄 Nuevo"
- [ ] Canvas limpio, listo para nuevo dibujo

### Test 8: Responsive
- [ ] Desktop (1920px): Todos los botones visibles
- [ ] Tablet (768px): Toolbar se arruma, pero funcional
- [ ] Móvil (320px): Interfaz funcional en vertical

### Test 9: Error Handling
- [ ] Cortador conexión internet → debe mostrar error
- [ ] IA timeout → retry automático
- [ ] JSON malformado → mostrar error, opción retry

---

## 📊 Dependency Map

```
TrazoMagicoApp.tsx
  ├─ useUndoRedo ────────────→ state/useUndoRedo.ts ✅
  ├─ InkCanvas ──────────────→ canvas/InkCanvas.tsx ✅
  ├─ TrazoMagicoToolbar ────→ components/TrazoMagicoToolbar.tsx 🆕
  ├─ StoryBookViewer ───────→ components/storybook/StoryBookViewer.tsx 🆕
  └─ generateMagicStory ────→ services/MagicStoryService.ts 🆕
      ├─ chatCompletionJSON ─→ ai/OpenRouterService.ts ✅
      └─ exported types ────→ services/MagicStoryService.ts 🆕

TrazoMagicoToolbar.tsx
  ├─ React hooks ✅
  └─ TrazoMagicoToolbar.css 🆕

StoryBookViewer.tsx
  ├─ StorySceneRenderer ─────→ components/storybook/StorySceneRenderer.tsx 🆕
  ├─ StoryCharacterGallery ──→ components/storybook/StoryCharacterGallery.tsx 🆕
  ├─ StorySceneRenderer.css 🆕
  ├─ StoryCharacterGallery.css 🆕
  └─ StoryBookViewer.css 🆕

MagicStoryService.ts
  └─ OpenRouterService ──────→ ai/OpenRouterService.ts ✅
```

---

## 🐛 Debugging Tips

### Si canvas no exporta imagen:
```typescript
// En TrazoMagicoApp.tsx
const handleMagicize = async () => {
  console.log('canvasRef.current:', canvasRef.current);
  console.log('canvas size:', canvasRef.current?.width, 'x', canvasRef.current?.height);
  const imageDataUrl = await exportCanvasAsImage(canvasRef.current!);
  console.log('exported image size (bytes):', imageDataUrl.length);
};
```

### Si IA devuelve error:
```typescript
// En MagicStoryService.ts
console.log('📤 Enviando a IA...');
console.log('Mode:', modoMagico);
console.log('Image size:', imageDataUrl.length / 1024 / 1024, 'MB');
// Revisar console del navegador
```

### Si JSON parse falla:
```typescript
// En chatCompletionJSON
try {
  const text = await chatCompletion(messages, options);
  console.log('📝 Raw response (first 500 chars):', text.substring(0, 500));
  const parsed = JSON.parse(text);
  return parsed;
} catch (error) {
  console.error('❌ JSON parse error:', error);
  // Reintentar
}
```

---

## 📦 Production Checklist

Antes de pasar a producción:

- [ ] Sanitización de contenido activada (`VITE_TRAZO_MAGICO_SAFETY_FILTER=true`)
- [ ] API keys en variables de entorno (NO hardcoded)
- [ ] OpenRouter rate limiting configurado
- [ ] GDPR policy en About/Privacy
- [ ] Términos de servicio mencionando "contenido para menores"
- [ ] Bug report email/form
- [ ] Telemetría anónima (sin datos personales)
- [ ] SSL certificate (HTTPS)
- [ ] Content-Security-Policy headers
- [ ] Bundles minificados (`npm run build`)

---

## 🎓 Next Steps (Después de MVP)

### Phase 2: Persistencia
- [ ] Backend (Supabase, Firebase)
- [ ] Guardar historias por usuario
- [ ] Historial de dibujos
- [ ] Compartir con padres/maestros

### Phase 3: Enhancements
- [ ] TTS (Text-to-Speech) para narración automática
- [ ] Audio background (música por modo)
- [ ] Ilustraciones generadas (Dall-e)
- [ ] Gamificación (badges, puntos)

### Phase 4: Educación
- [ ] Integration con plataformas LMS (Moodle, Canvas)
- [ ] Teacher dashboard
- [ ] Student progress tracking
- [ ] Curriculum alignment (Common Core, etc.)

---

## 📞 Support

**Si tienes dudas durante implementación:**

1. Revisar documentación en orden:
   - `TRAZO_MAGICO_RESUMEN.md` (visión general)
   - `TRAZO_MAGICO_ARQUITECTURA.md` (profundidad)
   - `TRAZO_MAGICO_IMPLEMENTACION.md` (código)
   - `TRAZO_MAGICO_INTEGRACION.md` (este archivo)

2. Verificar ejemplo de código en implementación.md

3. Test en dev mode con `npm run dev`

4. Revisar console.log() para debugging

---

## ✅ Resumen de Cambios Totales

| Tipo | Cantidad | Archivos |
|------|----------|----------|
| Crear | 11 | MagicStoryService, Toolbar, StoryBook components, App |
| Modificar | 0 | (CERO cambios en código existente) |
| Reutilizar | 7+ | InkCanvas, OpenRouter, useUndoRedo, etc. |
| Directorios | +1 | `src/components/storybook/` |

**Impacto en codebase existente:** ✅ CERO (100% backward compatible)

---

**¡Listo para comenzar! Sigue los 11 archivos arriba en orden.**
