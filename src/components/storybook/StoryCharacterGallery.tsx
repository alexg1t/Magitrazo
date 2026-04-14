import { useState } from 'react';
import type { StoryCharacter } from '../../services/MagicStoryService';
import './StoryCharacterGallery.css';

export interface StoryCharacterGalleryProps {
  characters: StoryCharacter[];
}

export function StoryCharacterGallery({ characters }: StoryCharacterGalleryProps) {
  const [selectedCharacterId, setSelectedCharacterId] = useState<number | null>(0);

  const selectedCharacter = selectedCharacterId !== null 
    ? characters.find((_, idx) => idx === selectedCharacterId)
    : null;

  return (
    <div className="character-gallery">
      <h2 className="gallery-title">Personajes 🎭</h2>

      {/* Character Carousel/Grid */}
      <div className="characters-grid">
        {characters.map((char, idx) => (
          <button
            key={idx}
            className={`character-card ${selectedCharacterId === idx ? 'active' : ''}`}
            onClick={() => setSelectedCharacterId(idx)}
            type="button"
          >
            <div className="character-card-emoji">{char.emoji}</div>
            <div className="character-card-name">{char.name}</div>
          </button>
        ))}
      </div>

      {/* Character Details Panel */}
      {selectedCharacter && (
        <div className="character-details animate-fade-in">
          <div className="details-emoji">{selectedCharacter.emoji}</div>
          
          <div className="details-content">
            <h3 className="details-name">{selectedCharacter.name}</h3>
            
            <div className="details-section">
              <label className="details-label">Personalidad</label>
              <p className="details-text">{selectedCharacter.personality}</p>
            </div>

            {selectedCharacter.role && (
              <div className="details-section">
                <label className="details-label">Rol en la Historia</label>
                <p className="details-text">{selectedCharacter.role}</p>
              </div>
            )}

            {selectedCharacter.specialAbility && (
              <div className="details-section ability">
                <label className="details-label">✨ Poder Especial</label>
                <p className="details-text">{selectedCharacter.specialAbility}</p>
              </div>
            )}

            {selectedCharacter.lesson && (
              <div className="details-section lesson">
                <label className="details-label">📚 Lección</label>
                <p className="details-text">{selectedCharacter.lesson}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
