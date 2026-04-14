import './TrazoMagicoToolbar.css';

export type TrazoColor = 'rojo' | 'azul' | 'amarillo' | 'verde';

const COLORS: Record<TrazoColor, string> = {
  rojo: '#FF5252',
  azul: '#2196F3',
  amarillo: '#FFD600',
  verde: '#4CAF50',
};

const SIZES = [2, 4, 8];

export interface TrazoMagicoToolbarProps {
  currentColor: TrazoColor;
  onColorChange: (color: TrazoColor) => void;
  currentSize: number;
  onSizeChange: (size: number) => void;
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
  canUndo,
  onUndo,
  isProcessing,
  onMagicize,
  onNewDrawing,
}: TrazoMagicoToolbarProps) {
  return (
    <div className="trazo-toolbar">
      {/* Color Selector */}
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

      {/* Size Selector */}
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

      {/* Action Buttons */}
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
