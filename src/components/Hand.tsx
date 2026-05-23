import React from 'react';
import type { ApiCard } from '../services/deckApi';
import { Card } from './Card';
import { calculateHandValue } from '../utils/blackjackRules';
import { useLanguage } from '../contexts/LanguageContext';

interface HandProps {
  title: string;
  cards: ApiCard[];
  isDealer?: boolean;
  hideSecondCard?: boolean;
}

export const Hand: React.FC<HandProps> = ({ 
  title, 
  cards, 
  isDealer = false, 
  hideSecondCard = false 
}) => {
  const { t } = useLanguage();
  
  // Calculate displayed score
  const getDisplayedScore = () => {
    if (cards.length === 0) return 0;
    
    if (isDealer && hideSecondCard && cards.length >= 2) {
      return calculateHandValue([cards[0]]);
    }
    
    return calculateHandValue(cards);
  };

  const score = getDisplayedScore();
  const isBust = score > 21;
  const isBlackjack = score === 21 && cards.length === 2 && (!isDealer || !hideSecondCard);

  return (
    <div className="hand-container">
      {/* Title & Score Indicator */}
      <div className="hand-title-bar">
        <h3 className="hand-title">
          {title}
        </h3>
        
        {cards.length > 0 && (
          <span className={`hand-score ${
            isBust 
            ? 'bust' 
            : isBlackjack 
              ? 'blackjack'
              : ''
          }`}>
            {score} {isBust && ` (${t('bust')})`} {isBlackjack && ` ${t('blackjack')}`}
          </span>
        )}
      </div>

      {/* Cards Row */}
      <div className="cards-row">
        {cards.length === 0 ? (
          <div className="cards-waiting-placeholder">
            {t('waitingForCards')}
          </div>
        ) : (
          cards.map((card, index) => {
            const isHidden = isDealer && hideSecondCard && index === 1;
            return (
              <div 
                key={`${card.code}-${index}`} 
                className="card-item"
                style={{ zIndex: index }}
              >
                <Card card={card} hidden={isHidden} />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
