import { useState } from 'react';
import type { StoryJSON } from '../../services/MagicStoryService';
import { StorySceneRenderer } from './StorySceneRenderer';
import { StoryCharacterGallery } from './StoryCharacterGallery';
import { VocabularyPanel } from './VocabularyPanel.tsx';
import './StoryBookViewer.css';

export interface StoryBookViewerProps {
  story: StoryJSON;
  onClose?: () => void;
}

export function StoryBookViewer({ story, onClose }: StoryBookViewerProps) {
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [showVocabulary, setShowVocabulary] = useState(false);

  const currentScene = story.scenes[currentSceneIndex];
  const hasNextScene = currentSceneIndex < story.scenes.length - 1;
  const hasPrevScene = currentSceneIndex > 0;

  const handleNextScene = () => {
    if (hasNextScene) {
      setCurrentSceneIndex((prev) => prev + 1);
    }
  };

  const handlePrevScene = () => {
    if (hasPrevScene) {
      setCurrentSceneIndex((prev) => prev - 1);
    }
  };

  return (
    <div className="storybook-container">
      {/* Header */}
      <div className="storybook-header">
        <div className="header-content">
          <h1 className="storybook-title">{story.title}</h1>
          {story.titleEmoji && <span className="title-emoji">{story.titleEmoji}</span>}
        </div>
        <p className="storybook-description">{story.description}</p>
      </div>

      {/* Main Content */}
      <div className="storybook-content">
        {/* Scene Navigation */}
        <div className="scene-navigation">
          <button
            className="nav-button prev-button"
            onClick={handlePrevScene}
            disabled={!hasPrevScene}
            type="button"
            aria-label="Escena anterior"
          >
            ← Atrás
          </button>

          <div className="scene-counter">
            <span className="current-scene">{currentSceneIndex + 1}</span>
            <span className="total-scenes">/ {story.scenes.length}</span>
          </div>

          <button
            className="nav-button next-button"
            onClick={handleNextScene}
            disabled={!hasNextScene}
            type="button"
            aria-label="Siguiente escena"
          >
            Adelante →
          </button>
        </div>

        {/* Current Scene */}
        <div className="scene-viewer">
          <StorySceneRenderer scene={currentScene} />
        </div>

        {/* Scene Progress Bar */}
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{
              width: `${((currentSceneIndex + 1) / story.scenes.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Sidebar */}
      <div className="storybook-sidebar">
        {/* Characters Gallery */}
        <div className="sidebar-section">
          <StoryCharacterGallery characters={story.characters} />
        </div>

        {/* Vocabulary Toggle */}
        {story.vocabularyList && story.vocabularyList.length > 0 && (
          <div className="sidebar-section">
            <button
              className={`vocabulary-toggle ${showVocabulary ? 'active' : ''}`}
              onClick={() => setShowVocabulary(!showVocabulary)}
              type="button"
            >
              <span className="toggle-icon">📖</span>
              <span className="toggle-text">Vocabulario</span>
            </button>

            {showVocabulary && (
              <VocabularyPanel vocabulary={story.vocabularyList} />
            )}
          </div>
        )}

        {/* Story Info */}
        <div className="sidebar-section story-info">
          <h3 className="info-title">ℹ️ Modo Educativo</h3>
          <p className="info-text">{story.educationalMode}</p>
        </div>
      </div>

      {/* Footer */}
      <div className="storybook-footer">
        <div className="footer-content">
          <button
            className="footer-button export-button"
            onClick={() => {
              const dataStr = JSON.stringify(story, null, 2);
              const dataBlob = new Blob([dataStr], { type: 'application/json' });
              const url = URL.createObjectURL(dataBlob);
              const link = document.createElement('a');
              link.href = url;
              link.download = `${story.title.replace(/\s+/g, '_')}.json`;
              link.click();
              URL.revokeObjectURL(url);
            }}
            type="button"
          >
            💾 Descargar Historia
          </button>

          {onClose && (
            <button
              className="footer-button close-button"
              onClick={onClose}
              type="button"
            >
              ✕ Cerrar
            </button>
          )}
        </div>

        <div className="footer-credits">
          <p>✨ Hecho con IA • Trazo Mágico</p>
        </div>
      </div>
    </div>
  );
}
