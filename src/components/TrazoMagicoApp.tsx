import { useState, useRef, useEffect } from 'react';
import { InkCanvas, type CanvasController } from '../canvas/InkCanvas';
import { DebugConsole } from '../debug/DebugConsole';
import { generateMagicStory, type StoryJSON } from '../services/MagicStoryService';
import { FloatingMenu } from './FloatingMenu';
import { StockBrush } from '../types/brush';
import { getPollinationsImageService } from '../services/PollinationsImageService';
// Import icons from React Icons
import { MdHighlight, MdPalette } from 'react-icons/md';
import { FaPen, FaMarker, FaPencilAlt, FaFeather, FaPaintBrush, FaChalkboard } from 'react-icons/fa';
import './TrazoMagicoApp.css';

export function TrazoMagicoApp() {
  const [currentColor, setCurrentColor] = useState<string>('#ee5a6f');
  const [currentBrush, setCurrentBrush] = useState<string>(StockBrush.BALLPOINT);
  const [currentSize, setCurrentSize] = useState<2 | 4 | 8>(4);
  const [educationalMode, setEducationalMode] = useState<'ciencia' | 'historia' | 'valores'>('ciencia');
  const [educationalTopic, setEducationalTopic] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedStory, setGeneratedStory] = useState<StoryJSON | null>(null);
  const [storyImages, setStoryImages] = useState<Record<number, string>>({});
  const [isGeneratingImages, setIsGeneratingImages] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showStoryBook, setShowStoryBook] = useState(false);
  const [showDebugConsole, setShowDebugConsole] = useState(false);
  const [briefMessage, setBriefMessage] = useState<string | null>(null);
  
  // Responsive drawer states - initialize correctly for mobile/desktop
  const isMobileInitial = window.innerWidth < 768;
  const [isMobile, setIsMobile] = useState(isMobileInitial);
  const [showTopicDrawer, setShowTopicDrawer] = useState(false);
  const [showToolsDrawer, setShowToolsDrawer] = useState(false);

  // Floating menu states (desktop & mobile)
  const [isStoryMenuMinified, setIsStoryMenuMinified] = useState(isMobileInitial);
  const [isPalettMenuMinified, setIsPaletteMenuMinified] = useState(isMobileInitial);
  const [storyMenuPosition, setStoryMenuPosition] = useState({ 
    x: 10, 
    y: isMobileInitial ? window.innerHeight - 180 : 120 
  });
  const [paletteMenuPosition, setPaletteMenuPosition] = useState({ 
    x: isMobileInitial ? window.innerWidth - 70 : window.innerWidth - 320, 
    y: isMobileInitial ? window.innerHeight - 180 : 120 
  });

  const canvasRef = useRef<CanvasController>(null);

  // Detect screen size for responsive layout
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Show brief message that disappears automatically
  const showBriefMessage = (message: string, duration = 2000) => {
    setBriefMessage(message);
    setTimeout(() => setBriefMessage(null), duration);
  };

  // Paleta expandida de colores
  const colorMap: Record<string, { hex: string; name: string }> = {
    rojo: { hex: '#ee5a6f', name: 'Rojo' },
    rosado: { hex: '#ff69b4', name: 'Rosado' },
    naranja: { hex: '#ff8c42', name: 'Naranja' },
    amarillo: { hex: '#f5a623', name: 'Amarillo' },
    lima: { hex: '#bef264', name: 'Lima' },
    verde: { hex: '#7ed321', name: 'Verde' },
    turquesa: { hex: '#06dccb', name: 'Turquesa' },
    azul: { hex: '#4a90e2', name: 'Azul' },
    purpura: { hex: '#9b59b6', name: 'Púrpura' },
    violeta: { hex: '#b565d8', name: 'Violeta' },
    marron: { hex: '#a0522d', name: 'Marrón' },
    gris: { hex: '#808080', name: 'Gris' },
    negro: { hex: '#000000', name: 'Negro' },
  };

  // Mapa de pinceles
  const brushMap: Record<string, { type: string; name: string }> = {
    [StockBrush.BALLPOINT]: { type: StockBrush.BALLPOINT, name: 'Bolígrafo' },
    [StockBrush.MARKER]: { type: StockBrush.MARKER, name: 'Marcador' },
    [StockBrush.PENCIL]: { type: StockBrush.PENCIL, name: 'Lápiz' },
    [StockBrush.CRAYON]: { type: StockBrush.CRAYON, name: 'Crayón' },
    [StockBrush.CHALK]: { type: StockBrush.CHALK, name: 'Tiza' },
    [StockBrush.BRUSH]: { type: StockBrush.BRUSH, name: 'Pincel' },
    [StockBrush.HIGHLIGHTER]: { type: StockBrush.HIGHLIGHTER, name: 'Resaltador' },
    [StockBrush.PEN]: { type: StockBrush.PEN, name: 'Pluma' },
  };

  // Helper function to get the icon for a brush type
  const getBrushIcon = (brushType: string) => {
    switch (brushType) {
      case StockBrush.BALLPOINT:
        return <FaPen size={20} />;
      case StockBrush.MARKER:
        return <FaMarker size={20} />;
      case StockBrush.PENCIL:
        return <FaPencilAlt size={20} />;
      case StockBrush.CRAYON:
        return <MdPalette size={20} />;
      case StockBrush.CHALK:
        return <FaChalkboard size={20} />;
      case StockBrush.BRUSH:
        return <FaPaintBrush size={20} />;
      case StockBrush.HIGHLIGHTER:
        return <MdHighlight size={20} />;
      case StockBrush.PEN:
        return <FaFeather size={20} />;
      default:
        return <FaPen size={20} />;
    }
  };

  const handleGenerateMagic = async () => {
    // Validar que haya un tema ingresado
    if (!educationalTopic.trim()) {
      showBriefMessage('🤔 ¿Sobre qué quieres crear tu historia?');
      return;
    }

    // Validar que haya dibujos
    if (!canvasRef.current?.hasContent?.()) {
      showBriefMessage('✏️ ¡Dibuja algo primero!');
      return;
    }

    if (!canvasRef.current) {
      setError('Canvas no disponible para generar historia');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      // Convertir canvas a imagen base64 usando el método expuesto
      const imageBase64 = canvasRef.current?.getCanvasImage?.();
      if (!imageBase64) {
        setError('No se pudo capturar la imagen del canvas');
        return;
      }

      // Generar historia usando IA
      const story = await generateMagicStory(
        imageBase64,
        educationalMode,
        {
          childAge: 7,
          language: 'es',
          includeVocabulary: true,
          specificTopic: educationalTopic || undefined,
        }
      );

      setGeneratedStory(story);
      setShowStoryBook(true);
      
      // Generar imágenes para las escenas (de forma asíncrona, sin bloquear)
      generateStoryImages(story);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(`Error generando historia: ${errorMessage}`);
      console.error('Error generating magic story:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSizeChange = (size: number) => {
    setCurrentSize(size as 2 | 4 | 8);
  };

  const handleUndo = () => {
    canvasRef.current?.undo?.();
  };

  // Get unique characters that appear in a scene (based on scene description mentions)
  const getCharactersInScene = (scene: any, story: any): Array<{emoji: string; name: string}> => {
    const charactersInScene: Array<{emoji: string; name: string}> = [];
    const sceneText = (scene.description + scene.title).toLowerCase();
    
    story.characters.forEach((char: any) => {
      if (sceneText.includes(char.name.toLowerCase())) {
        charactersInScene.push({
          emoji: char.emoji || '👤',
          name: char.name
        });
      }
    });
    
    // Si no detecta personajes, agregar el primer personaje por defecto
    if (charactersInScene.length === 0 && story.characters.length > 0) {
      charactersInScene.push({
        emoji: story.characters[0].emoji || '👤',
        name: story.characters[0].name
      });
    }
    
    return charactersInScene;
  };

  const handleClear = () => {
    canvasRef.current?.clearAll?.();
    setError(null);
  };

  // Generate a single comic-strip image with all scenes, then slice it
  const generateStoryImages = async (story: StoryJSON) => {
    try {
      setIsGeneratingImages(true);
      const imageService = getPollinationsImageService();
      const newImages: Record<number, string> = {};

      // Crear prompt para todas las escenas en un layout tipo cómic vertical
      const scenesDescription = story.scenes
        .map(s => `
ESCENA ${s.sequenceNumber}: ${s.title}
${s.description}`)
        .join('\n---\n');

      const prompt = `
Crea una ilustración estilo CÓMIC INFANTIL VERTICAL con ${story.scenes.length} paneles (uno debajo del otro, separados claramente).

PERSONAJES PRINCIPALES (aparecen en varias escenas):
${story.characters.map(c => `- ${c.name}: ${c.description}`).join('\n')}

ELEMENTOS DEL DIBUJO ORIGINAL:
${story.detectedElements.join(', ')}

TEMA: ${story.theme} (${story.educationalMode})

PANELES A ILUSTRAR:
${scenesDescription}

INSTRUCCIONES MUY IMPORTANTES:
1. LAYOUT: Crea exactamente ${story.scenes.length} paneles VERTICALES (uno encima del otro)
2. CADA PANEL debe estar CLARAMENTE SEPARADO con líneas o espacios visibles
3. Las imágenes deben ser proporcionales: cada panel tiene su altura
4. Los paneles deben ocupar TODA la altura de la imagen (sin espacios en blanco al final)
5. PERSONAJES: Asegúrate que el personaje del dibujo original aparezca de manera reconocible en TODAS las escenas
6. COLORES: Brillantes, seguros para niños, estilo ilustración infantil profesional
7. CADA PANEL debe contar su propia parte de la historia
8. NO incluir TEXTO, números, ni palabras en la imagen
9. Proporción: aproximadamente 1:${story.scenes.length} (ancho:alto total)
`;

      const controller = new AbortController();
      const result = await imageService.generateImage(
        { 
          prompt,
          width: 512,
          height: 512 * story.scenes.length
        }, 
        controller.signal
      );
      
      // Cargar la imagen generada y hacer slice
      await sliceComicImage(result.imageDataUrl, story.scenes, newImages);
      setStoryImages(newImages);
    } catch (err) {
      console.error('Error en generación de imágenes:', err);
    } finally {
      setIsGeneratingImages(false);
    }
  };

  // Slice a comic strip image into individual scene images
  const sliceComicImage = (imageDataUrl: string, scenes: any[], outputMap: Record<number, string>) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('No se pudo obtener contexto 2D del canvas'));
            return;
          }

          const totalHeight = img.height;
          const width = img.width;
          const sceneHeight = Math.round(totalHeight / scenes.length);

          // Extraer cada panel
          for (let i = 0; i < scenes.length; i++) {
            const scene = scenes[i];
            const y = i * sceneHeight;
            
            canvas.width = width;
            canvas.height = sceneHeight;
            
            // Dibujar solo la sección de este panel
            ctx.drawImage(
              img,
              0, y,                    // source x, y
              width, sceneHeight,       // source width, height
              0, 0,                     // dest x, y
              width, sceneHeight        // dest width, height
            );

            // Convertir a data URL
            outputMap[scene.sequenceNumber] = canvas.toDataURL('image/png');
          }

          resolve(undefined);
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error('Error cargando imagen del cómic'));
      img.src = imageDataUrl;
    });
  };

  return (
    <div className="trazo-magico-app">
      {/* Header */}
      <div style={{
        padding: '20px',
        fontSize: '18px',
        color: 'white',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        textAlign: 'center'
      }}>
        <h1>✨ MagiTrazo ✨</h1>
        <p>¡Dibuja historias mágicas y IA te ayuda a hacerlas realidad!</p>
      </div>

      {/* Main Layout: Responsive for Desktop & Mobile */}
      {isMobile ? (
        /* MOBILE LAYOUT - Same floating menus as desktop */
        <div style={{
          display: 'flex',
          padding: '0',
          background: '#f5f5f5',
          height: 'calc(100vh - 160px)',
          width: '100vw',
          overflow: 'hidden',
          position: 'relative',
          touchAction: 'none'
        }}>
          {/* Full-width Canvas */}
          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            height: '100%',
            minWidth: 0
          }}>
            <div className="canvas-area" style={{
              flex: 1,
              border: 'none',
              borderRadius: '0',
              background: 'white',
              position: 'relative',
              overflow: 'hidden',
              padding: '0',
              margin: '0',
              touchAction: 'none'
            }}>
              <InkCanvas
                ref={canvasRef}
                noteElements={{ elements: [] }}
                brushColor={currentColor}
                brushSize={currentSize}
                brushType={currentBrush}
              />
            </div>
          </div>

          {/* Floating Menu - Story/Topic (Mobile) */}
          <FloatingMenu
            title="Tipo de Cuento"
            icon="📖"
            minified={isStoryMenuMinified}
            onToggleMinified={setIsStoryMenuMinified}
            initialPosition={storyMenuPosition}
            onPositionChange={setStoryMenuPosition}
            collapsible={true}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontWeight: 'bold', color: '#333', fontSize: '12px', display: 'block', marginBottom: '6px' }}>✨ Tipo:</label>
                <select
                  value={educationalMode}
                  onChange={(e) => setEducationalMode(e.target.value as 'ciencia' | 'historia' | 'valores')}
                  style={{
                    width: '100%',
                    padding: '8px',
                    borderRadius: '4px',
                    border: '2px solid #667eea',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  <option value="ciencia">🔬 Ciencia</option>
                  <option value="historia">📜 Historia</option>
                  <option value="valores">💖 Valores</option>
                </select>
              </div>
              <div>
                <label style={{ fontWeight: 'bold', color: '#333', fontSize: '12px', display: 'block', marginBottom: '6px' }}>😂 ¿Sobre qué?:</label>
                <input
                  type="text"
                  value={educationalTopic}
                  onChange={(e) => setEducationalTopic(e.target.value)}
                  placeholder="ej: dinosaurios..."
                  style={{
                    width: '100%',
                    padding: '8px',
                    borderRadius: '4px',
                    border: '2px solid #ccc',
                    fontSize: '12px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <button
                onClick={handleGenerateMagic}
                disabled={isGenerating || !educationalTopic.trim()}
                style={{
                  padding: '8px 12px',
                  background: isGenerating || !educationalTopic.trim() ? '#cccccc' : '#4a90e2',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: isGenerating || !educationalTopic.trim() ? 'not-allowed' : 'pointer',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}
              >
                {isGenerating ? '⏳ Creando...' : '✨ ¡Crear Historia!'}
              </button>
            </div>
          </FloatingMenu>

          {/* Floating Menu - Palette/Tools (Mobile) */}
          <FloatingMenu
            title="Pinceles"
            icon="🎨"
            minified={isPalettMenuMinified}
            onToggleMinified={setIsPaletteMenuMinified}
            initialPosition={paletteMenuPosition}
            onPositionChange={setPaletteMenuPosition}
            collapsible={true}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontWeight: 'bold', color: '#333', fontSize: '12px', display: 'block', marginBottom: '6px' }}>🎨 Color:</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', maxHeight: '180px', overflowY: 'auto' }}>
                  {Object.entries(colorMap).map(([key, { hex, name }]) => (
                    <button
                      key={key}
                      style={{
                        width: '100%',
                        height: '28px',
                        backgroundColor: hex,
                        border: currentColor === hex ? '3px solid #000' : '2px solid #999',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '10px',
                        fontWeight: 'bold',
                        color: hex === '#ffffff' || hex === '#f5a623' || hex === '#bef264' ? '#000' : '#fff',
                        textShadow: '1px 1px 2px rgba(0,0,0,0.5)'
                      }}
                      onClick={() => setCurrentColor(hex)}
                      title={name}
                    >
                      {name.charAt(0)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ fontWeight: 'bold', color: '#333', fontSize: '12px', display: 'block', marginBottom: '6px' }}>🖌️ Pincel:</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  {Object.entries(brushMap).map(([key, { name }]) => (
                    <button
                      key={key}
                      style={{
                        padding: '8px',
                        background: currentBrush === key ? '#667eea' : '#f0f0f0',
                        border: currentBrush === key ? '2px solid #667eea' : '2px solid #ccc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '18px',
                        color: currentBrush === key ? 'white' : '#333'
                      }}
                      onClick={() => setCurrentBrush(key)}
                      title={name}
                    >
                      {getBrushIcon(key)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ fontWeight: 'bold', color: '#333', fontSize: '12px', display: 'block', marginBottom: '6px' }}>📏 Grosor:</label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {[2, 4, 8].map((size) => (
                    <button
                      key={size}
                      style={{
                        flex: 1,
                        padding: '6px',
                        background: currentSize === size ? '#667eea' : '#f0f0f0',
                        border: currentSize === size ? '2px solid #667eea' : '2px solid #ccc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: currentSize === size ? 'white' : '#333'
                      }}
                      onClick={() => handleSizeChange(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingTop: '6px', borderTop: '2px solid #f0f0f0' }}>
                <button
                  onClick={handleUndo}
                  style={{
                    padding: '8px 12px',
                    background: '#666',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}
                >
                  ↶ Atrás
                </button>
                <button
                  onClick={handleClear}
                  style={{
                    padding: '8px 12px',
                    background: '#ff9800',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}
                >
                  🗑️ Nuevo
                </button>
              </div>
            </div>
          </FloatingMenu>
        </div>
      ) : (
        /* DESKTOP LAYOUT - Full canvas with floating menus */
        <div style={{
          display: 'flex',
          padding: '12px',
          background: '#f5f5f5',
          minHeight: 'calc(100vh - 200px)',
          overflow: 'hidden',
          position: 'relative'
        }}>
          {/* Full-width Canvas */}
          <div style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minWidth: 0
          }}>
            <div className="canvas-area" style={{
              flex: 1,
              border: '2px solid #333',
              borderRadius: '8px',
              background: 'white',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <InkCanvas
                ref={canvasRef}
                noteElements={{ elements: [] }}
                brushColor={currentColor}
                brushSize={currentSize}
                brushType={currentBrush}
              />
            </div>
          </div>

          {/* Floating Menu - Story/Topic */}
          <FloatingMenu
            title="Tipo de Cuento"
            icon="📖"
            minified={isStoryMenuMinified}
            onToggleMinified={setIsStoryMenuMinified}
            initialPosition={storyMenuPosition}
            onPositionChange={setStoryMenuPosition}
            collapsible={true}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontWeight: 'bold', color: '#333', fontSize: '12px', display: 'block', marginBottom: '6px' }}>✨ Tipo:</label>
                <select
                  value={educationalMode}
                  onChange={(e) => setEducationalMode(e.target.value as 'ciencia' | 'historia' | 'valores')}
                  style={{
                    width: '100%',
                    padding: '8px',
                    borderRadius: '4px',
                    border: '2px solid #667eea',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  <option value="ciencia">🔬 Ciencia</option>
                  <option value="historia">📜 Historia</option>
                  <option value="valores">💖 Valores</option>
                </select>
              </div>
              <div>
                <label style={{ fontWeight: 'bold', color: '#333', fontSize: '12px', display: 'block', marginBottom: '6px' }}>😂 ¿Sobre qué?:</label>
                <input
                  type="text"
                  value={educationalTopic}
                  onChange={(e) => setEducationalTopic(e.target.value)}
                  placeholder="ej: dinosaurios..."
                  style={{
                    width: '100%',
                    padding: '8px',
                    borderRadius: '4px',
                    border: '2px solid #ccc',
                    fontSize: '12px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <button
                onClick={handleGenerateMagic}
                disabled={isGenerating || !educationalTopic.trim()}
                style={{
                  padding: '8px 12px',
                  background: isGenerating || !educationalTopic.trim() ? '#cccccc' : '#4a90e2',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: isGenerating || !educationalTopic.trim() ? 'not-allowed' : 'pointer',
                  fontSize: '12px',
                  fontWeight: 'bold'
                }}
              >
                {isGenerating ? '⏳ Creando...' : '✨ ¡Crear Historia!'}
              </button>
            </div>
          </FloatingMenu>

          {/* Floating Menu - Palette/Tools */}
          <FloatingMenu
            title="Pinceles"
            icon="🎨"
            minified={isPalettMenuMinified}
            onToggleMinified={setIsPaletteMenuMinified}
            initialPosition={paletteMenuPosition}
            onPositionChange={setPaletteMenuPosition}
            collapsible={true}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontWeight: 'bold', color: '#333', fontSize: '12px', display: 'block', marginBottom: '6px' }}>🎨 Color:</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', maxHeight: '180px', overflowY: 'auto' }}>
                  {Object.entries(colorMap).map(([key, { hex, name }]) => (
                    <button
                      key={key}
                      style={{
                        width: '100%',
                        height: '28px',
                        backgroundColor: hex,
                        border: currentColor === hex ? '3px solid #000' : '2px solid #999',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '10px',
                        fontWeight: 'bold',
                        color: hex === '#ffffff' || hex === '#f5a623' || hex === '#bef264' ? '#000' : '#fff',
                        textShadow: '1px 1px 2px rgba(0,0,0,0.5)'
                      }}
                      onClick={() => setCurrentColor(hex)}
                      title={name}
                    >
                      {name.charAt(0)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ fontWeight: 'bold', color: '#333', fontSize: '12px', display: 'block', marginBottom: '6px' }}>🖌️ Pincel:</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  {Object.entries(brushMap).map(([key, { name }]) => (
                    <button
                      key={key}
                      style={{
                        padding: '8px',
                        background: currentBrush === key ? '#667eea' : '#f0f0f0',
                        border: currentBrush === key ? '2px solid #667eea' : '2px solid #ccc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '18px',
                        color: currentBrush === key ? 'white' : '#333'
                      }}
                      onClick={() => setCurrentBrush(key)}
                      title={name}
                    >
                      {getBrushIcon(key)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label style={{ fontWeight: 'bold', color: '#333', fontSize: '12px', display: 'block', marginBottom: '6px' }}>📏 Grosor:</label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {[2, 4, 8].map((size) => (
                    <button
                      key={size}
                      style={{
                        flex: 1,
                        padding: '6px',
                        background: currentSize === size ? '#667eea' : '#f0f0f0',
                        border: currentSize === size ? '2px solid #667eea' : '2px solid #ccc',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        color: currentSize === size ? 'white' : '#333'
                      }}
                      onClick={() => handleSizeChange(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingTop: '6px', borderTop: '2px solid #f0f0f0' }}>
                <button
                  onClick={handleUndo}
                  style={{
                    padding: '8px 12px',
                    background: '#666',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}
                >
                  ↶ Atrás
                </button>
                <button
                  onClick={handleClear}
                  style={{
                    padding: '8px 12px',
                    background: '#ff9800',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}
                >
                  🗑️ Nuevo
                </button>
                <button
                  onClick={() => setShowDebugConsole(!showDebugConsole)}
                  style={{
                    padding: '8px 12px',
                    background: showDebugConsole ? '#ff6b6b' : '#666',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}
                >
                  {showDebugConsole ? '🔽 Logs' : '🔼 Logs'}
                </button>
              </div>
            </div>
          </FloatingMenu>
        </div>
      )}

      {/* Debug Console (below main layout) */}
      <DebugConsole visible={showDebugConsole} />

      {/* Error Display as Brief Message */}
      {error && !error.includes('🤔') && !error.includes('✏️') && (
        <div style={{
          position: 'fixed',
          top: '80px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: '#ffebee',
          border: '2px solid #f44336',
          borderRadius: '8px',
          padding: '12px 20px',
          color: '#c62828',
          fontSize: '14px',
          fontWeight: 'bold',
          zIndex: 1200,
          animation: 'slideDown 0.3s ease-out',
          boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
        }}>
          ⚠️ Error: {error}
        </div>
      )}

      {/* Loading Indicator */}
      {isGenerating && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            padding: '30px',
            borderRadius: '10px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>✨</div>
            <div style={{ fontSize: '18px' }}>Creando tu historia mágica...</div>
          </div>
        </div>
      )}

      {/* Brief Message Pop-up */}
      {briefMessage && (
        <div style={{
          position: 'fixed',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: '#fff3cd',
          border: '2px solid #ffc107',
          borderRadius: '8px',
          padding: '12px 20px',
          color: '#856404',
          fontSize: '14px',
          fontWeight: 'bold',
          zIndex: 1500,
          animation: 'slideDown 0.3s ease-out',
          boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
        }}>
          {briefMessage}
        </div>
      )}

      {/* Story Book Modal */}
      {showStoryBook && generatedStory && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000,
          animation: 'fadeIn 0.3s ease-out',
          padding: '20px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            width: '90%',
            maxWidth: '600px',
            maxHeight: '85vh',
            overflowY: 'auto',
            boxShadow: '0 16px 48px rgba(0,0,0,0.3)',
            animation: 'slideUp 0.3s ease-out'
          }}>
            {/* Close Button */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '20px 24px',
              borderBottom: '2px solid #f0f0f0',
              position: 'sticky',
              top: 0,
              background: 'white',
              zIndex: 2001
            }}>
              <h2 style={{ margin: 0, color: '#4a90e2', fontSize: '24px' }}>📖 Tu Historia Mágica</h2>
              <button
                onClick={() => setShowStoryBook(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '32px',
                  cursor: 'pointer',
                  color: '#999',
                  padding: 0,
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ✕
              </button>
            </div>

            {/* Story Content */}
            <div style={{ padding: '24px' }}>
              <h3 style={{ color: '#333', fontSize: '20px', marginTop: 0 }}>{generatedStory.title}</h3>
              <p style={{ fontSize: '16px', lineHeight: '1.8', color: '#555', marginBottom: '24px' }}>
                {generatedStory.conclusion}
              </p>

              {/* Scenes with Images */}
              {generatedStory.scenes && generatedStory.scenes.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <h4 style={{ color: '#667eea', fontSize: '16px', marginBottom: '16px' }}>🎬 Escenas de la Historia:</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {generatedStory.scenes.map((scene, idx) => (
                      <div key={idx} style={{
                        border: '2px solid #e0e0e0',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        backgroundColor: '#fafafa'
                      }}>
                        {/* Scene Image (if available) */}
                        {storyImages[scene.sequenceNumber] && (
                          <div style={{
                            width: '100%',
                            maxHeight: '300px',
                            overflow: 'hidden',
                            backgroundColor: '#f0f0f0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <img
                              src={storyImages[scene.sequenceNumber]}
                              alt={scene.title}
                              style={{
                                width: '100%',
                                height: 'auto',
                                objectFit: 'cover'
                              }}
                            />
                          </div>
                        )}
                        {isGeneratingImages && !storyImages[scene.sequenceNumber] && (
                          <div style={{
                            width: '100%',
                            height: '200px',
                            backgroundColor: '#f0f0f0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#999',
                            fontSize: '14px',
                            fontStyle: 'italic'
                          }}>
                            ✨ Generando imagen...
                          </div>
                        )}
                        
                        {/* Scene Text */}
                        <div style={{ padding: '16px' }}>
                          <h5 style={{ marginTop: 0, marginBottom: '12px', color: '#333', fontSize: '15px', fontWeight: 'bold' }}>
                            {scene.sceneEmoji} Escena {scene.sequenceNumber}: {scene.title}
                          </h5>
                          
                          {/* Characters in this scene */}
                          {getCharactersInScene(scene, generatedStory).length > 0 && (
                            <div style={{ marginBottom: '10px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                              {getCharactersInScene(scene, generatedStory).map((char, idx) => (
                                <span key={idx} style={{
                                  background: '#f0f0f0',
                                  padding: '4px 10px',
                                  borderRadius: '16px',
                                  fontSize: '12px',
                                  color: '#555',
                                  fontWeight: '500'
                                }}>
                                  {char.emoji} {char.name}
                                </span>
                              ))}
                            </div>
                          )}
                          
                          {/* Scene description */}
                          <p style={{ margin: 0, color: '#666', fontSize: '13px', lineHeight: '1.7' }}>
                            {scene.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {generatedStory.characters && generatedStory.characters.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <h4 style={{ color: '#667eea', fontSize: '16px', marginBottom: '12px' }}>👥 Personajes:</h4>
                  <ul style={{ listStyle: 'none', padding: 0 }}>
                    {generatedStory.characters.map((char, idx) => (
                      <li key={idx} style={{ marginBottom: '8px', paddingLeft: '16px', borderLeft: '4px solid #667eea', paddingTop: '4px', paddingBottom: '4px' }}>
                        <strong style={{ color: '#333' }}>{char.name}</strong>
                        <br />
                        <span style={{ color: '#666', fontSize: '14px' }}>{char.description}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {generatedStory.vocabulary && generatedStory.vocabulary.length > 0 && (
                <div>
                  <h4 style={{ color: '#667eea', fontSize: '16px', marginBottom: '12px' }}>📚 Vocabulario Nuevo:</h4>
                  <ul style={{ listStyle: 'none', padding: 0 }}>
                    {generatedStory.vocabulary.map((word, idx) => (
                      <li key={idx} style={{ marginBottom: '8px', paddingLeft: '16px', borderLeft: '4px solid #764ba2', paddingTop: '4px', paddingBottom: '4px' }}>
                        <strong style={{ color: '#333' }}>{word.word}</strong>
                        <br />
                        <span style={{ color: '#666', fontSize: '14px' }}>{word.definition}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Close Button at Bottom */}
            <div style={{
              padding: '16px 24px',
              borderTop: '2px solid #f0f0f0',
              textAlign: 'center',
              background: '#f9f9f9'
            }}>
              <button
                onClick={() => setShowStoryBook(false)}
                style={{
                  padding: '12px 32px',
                  background: '#4a90e2',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}
              >
                ✕ Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
