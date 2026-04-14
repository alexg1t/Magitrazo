import React, { useState } from 'react';
import { InkCanvas } from '../canvas/InkCanvas';
import { TrazoMagicoToolbar } from './TrazoMagicoToolbar';
import './TrazoMagicoApp.css';

export function TrazoMagicoApp() {
  const [currentColor, setCurrentColor] = useState<'rojo' | 'azul' | 'amarillo' | 'verde'>('rojo');
  const [currentSize, setCurrentSize] = useState<2 | 4 | 8>(4);
  const [educationalMode, setEducationalMode] = useState<'ciencia' | 'historia' | 'valores'>('ciencia');

  const colorMap: Record<string, string> = {
    rojo: '#ee5a6f',
    azul: '#4a90e2',
    amarillo: '#f5a623',
    verde: '#7ed321',
  };

  const getCurrentBrush = () => ({
    color: colorMap[currentColor],
    size: currentSize,
    stockBrush: 'pen',
  });

  const handleGenerateMagic = () => {
    console.log('Generar historia mágica con modo:', educationalMode);
    // TODO: Implementar generación de historia
  };

  const handleUndo = () => {
    console.log('Undo action');
    // TODO: Implementar undo
  };

  return (
    <div className="trazo-magico-app">
      <div style={{
        padding: '20px',
        fontSize: '18px',
        color: 'white',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        textAlign: 'center'
      }}>
        <h1>🎨 TRAZO MÁGICO FUNCIONANDO</h1>
        <p>Canvas de dibujo y toolbar integrados:</p>
      </div>

      {/* Canvas Area */}
      <div className="canvas-area" style={{
        width: '100%',
        height: '600px',
        border: '2px solid #333',
        borderRadius: '8px',
        margin: '20px',
        background: 'white',
        position: 'relative'
      }}>
        <InkCanvas
          brush={getCurrentBrush()}
          noteElementsRef={{ current: { elements: [] } }}
        />

        {/* Toolbar */}
        <TrazoMagicoToolbar
          currentColor={currentColor}
          onColorChange={setCurrentColor}
          currentSize={currentSize}
          onSizeChange={setCurrentSize}
          modoMagico={educationalMode}
          onModoChange={setEducationalMode}
          canUndo={true}
          onUndo={handleUndo}
          isProcessing={false}
          onGenerateMagic={handleGenerateMagic}
        />
      </div>

      <div style={{
        padding: '20px',
        textAlign: 'center',
        color: 'white',
        background: '#333'
      }}>
        <p>¡Ya puedes dibujar! Próximo paso: Generación de historias con IA</p>
      </div>
    </div>
  );
}
