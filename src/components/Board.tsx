import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface BoardProps {
  dealerHand: React.ReactNode;
  playerHand: React.ReactNode;
  bet: number;
  remainingCards: number;
}

export const Board: React.FC<BoardProps> = ({
  dealerHand,
  playerHand,
  bet,
  remainingCards
}) => {
  const { t } = useLanguage();

  return (
    <div className="casino-board">
      
      {/* Upper Area: Dealer Hand & Card Shoe Stack */}
      <div className="board-upper">
        {/* Dealer Hand (Middle) */}
        <div className="board-dealer">
          {dealerHand}
        </div>

        {/* Card Shoe (Right) */}
        <div className="board-deck">
          <div className="board-deck-text">
            <span className="board-deck-label">{t('shoe')}</span>
            <span className="board-deck-val">{remainingCards} {t('cardsRemaining')}</span>
          </div>
          <div className="deck-stack-position">
            <div className="deck-back-drawn">
              <div className="card-back-pattern"></div>
            </div>
            {/* 3D stacked deck effect */}
            <div className="deck-stack-card layer-1">
              <div className="card-back-pattern"></div>
            </div>
            <div className="deck-stack-card layer-2">
              <div className="card-back-pattern"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Area: Betting Spot (Betting Circle) */}
      <div className="betting-spot">
        {/* Real Casino felt betting circle */}
        <div className={`bet-circle ${bet > 0 ? 'active' : ''}`}>
          <span className="bet-circle-label">{t('betTitle')}</span>
          
          {bet > 0 ? (
            <>
              {/* Stacked chip look */}
              <div className={`bet-chip-stack ${
                bet >= 500 ? 'chip-500' : bet >= 100 ? 'chip-100' : bet >= 50 ? 'chip-50' : 'chip-10'
              }`}>
                ${bet}
              </div>
              <span className="bet-circle-status">{t('betCircleActive')}</span>
            </>
          ) : (
            <span className="bet-circle-empty">{t('betCircleEmpty')}</span>
          )}
        </div>
      </div>

      {/* Lower Area: Player Hand */}
      <div className="board-player">
        {playerHand}
      </div>

    </div>
  );
};
