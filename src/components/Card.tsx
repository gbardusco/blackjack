import React, { useState } from 'react';
import type { ApiCard } from '../services/deckApi';

interface CardProps {
  card: ApiCard;
  hidden?: boolean;
}

export const Card: React.FC<CardProps> = ({ card, hidden = false }) => {
  const [imgError, setImgError] = useState(false);

  // Translate suit to standard symbol
  const getSuitSymbol = (suitName: string) => {
    switch (suitName.toUpperCase()) {
      case 'SPADES': return '♠';
      case 'DIAMONDS': return '♦';
      case 'CLUBS': return '♣';
      case 'HEARTS': return '♥';
      default: return '?';
    }
  };

  // Check if suit is red
  const isRedSuit = (suitName: string) => {
    return ['DIAMONDS', 'HEARTS'].includes(suitName.toUpperCase());
  };

  // Convert card value to short label (e.g., ACE -> A, JACK -> J, 10 -> 10)
  const getCardValueLabel = (value: string) => {
    const val = value.toUpperCase();
    if (val === 'ACE') return 'A';
    if (val === 'JACK') return 'J';
    if (val === 'QUEEN') return 'Q';
    if (val === 'KING') return 'K';
    return value;
  };

  const suitSymbol = getSuitSymbol(card.suit);
  const isRed = isRedSuit(card.suit);
  const valueLabel = getCardValueLabel(card.value);

  return (
    <div className={`card-container ${!hidden ? 'flipped' : ''}`}>
      <div className="card-inner">
        {/* Card Back */}
        <div className="card-back">
          <div className="card-back-pattern"></div>
        </div>

        {/* Card Front */}
        <div className="card-front">
          {imgError ? (
            // Custom CSS/HTML Fallback Card
            <div className={`custom-card-face ${isRed ? 'custom-card-red' : 'custom-card-black'}`}>
              <div className="flex justify-between items-start w-full text-sm leading-none font-bold">
                <span>{valueLabel}</span>
                <span className="text-xs">{suitSymbol}</span>
              </div>
              <div className="text-4xl text-center self-center font-bold select-none my-auto">
                {suitSymbol}
              </div>
              <div className="flex justify-between items-end w-full text-sm leading-none font-bold rotate-180">
                <span>{valueLabel}</span>
                <span className="text-xs">{suitSymbol}</span>
              </div>
            </div>
          ) : (
            // API Card Image
            <img 
              src={card.image} 
              alt={`${card.value} of ${card.suit}`}
              onError={() => setImgError(true)}
              loading="eager"
            />
          )}
        </div>
      </div>
    </div>
  );
};
