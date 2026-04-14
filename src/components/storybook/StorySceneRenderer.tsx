import './StorySceneRenderer.css';
import type { StoryScene } from '../../services/MagicStoryService';

export interface StorySceneRendererProps {
  scene: StoryScene;
}

export function StorySceneRenderer({ scene }: StorySceneRendererProps) {
  return (
    <div className="scene-container animate-fade-in">
      {/* Scene Header */}
      <div className="scene-header">
        {scene.sceneEmoji && <span className="scene-emoji">{scene.sceneEmoji}</span>}
        <h2 className="scene-title">{scene.title}</h2>
      </div>

      {/* Description */}
      <div className="scene-description">
        <p>{scene.description}</p>
      </div>

      {/* Dialogues */}
      {scene.dialogue && scene.dialogue.length > 0 && (
        <div className="dialogue-section">
          {scene.dialogue.map((line: { character: string; text: string }, idx: number) => (
            <div key={idx} className="dialogue-bubble">
              <strong className="character-name">{line.character}:</strong>
              <p className="dialogue-text">{line.text}</p>
            </div>
          ))}
        </div>
      )}

      {/* Educational Concept */}
      {scene.educationalConcept && (
        <div className="educational-badge">
          <span className="badge-icon">📌</span>
          <span className="badge-text">{scene.educationalConcept}</span>
        </div>
      )}

      {/* Moral Lesson */}
      {scene.moralLesson && (
        <div className="moral-lesson">
          <span className="lesson-icon">✨</span>
          <em className="lesson-text">{scene.moralLesson}</em>
        </div>
      )}
    </div>
  );
}
