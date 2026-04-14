import { useState } from 'react';
import type { VocabularyWord } from '../../services/MagicStoryService';
import './VocabularyPanel.css';

export interface VocabularyPanelProps {
  vocabulary: VocabularyWord[];
}

export function VocabularyPanel({ vocabulary }: VocabularyPanelProps) {
  const [expandedWord, setExpandedWord] = useState<number | null>(null);

  return (
    <div className="vocabulary-panel">
      <h3 className="vocab-title">📚 Palabras Nuevas</h3>

      <div className="vocabulary-list">
        {vocabulary.map((word, idx) => (
          <div
            key={idx}
            className={`vocabulary-item ${expandedWord === idx ? 'expanded' : ''}`}
          >
            <button
              className="vocab-word-button"
              onClick={() =>
                setExpandedWord(expandedWord === idx ? null : idx)
              }
              type="button"
            >
              <span className="vocab-word">{word.word}</span>
              <span className="expand-icon">
                {expandedWord === idx ? '▼' : '▶'}
              </span>
            </button>

            {expandedWord === idx && (
              <div className="vocab-definition animate-slide-down">
                <p className="definition-text">{word.definition}</p>

                {word.exampleSentence && (
                  <div className="example-section">
                    <p className="example-label">Ejemplo:</p>
                    <p className="example-text">
                      <em>"{word.exampleSentence}"</em>
                    </p>
                  </div>
                )}

                {word.relatedWords && word.relatedWords.length > 0 && (
                  <div className="related-section">
                    <p className="related-label">Palabras relacionadas:</p>
                    <div className="related-words">
                      {word.relatedWords.map((relWord, relIdx) => (
                        <span key={relIdx} className="related-tag">
                          {relWord}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="vocab-stats">
        <p className="stats-text">
          📖 {vocabulary.length} palabra{vocabulary.length !== 1 ? 's' : ''} nueva
          {vocabulary.length !== 1 ? 's' : ''}
        </p>
      </div>
    </div>
  );
}
