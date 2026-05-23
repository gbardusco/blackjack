import React from 'react';
import type { GameState } from '../hooks/useBlackjack';
import { useLanguage } from '../contexts/LanguageContext';

interface ActionControlsProps {
  onHit: () => void;
  onStand: () => void;
  onDoubleDown: () => void;
  onNextRound: () => void;
  gameState: GameState;
  chips: number;
  bet: number;
  loading: boolean;
}

export const ActionControls: React.FC<ActionControlsProps> = ({
  onHit,
  onStand,
  onDoubleDown,
  onNextRound,
  gameState,
  chips,
  bet,
  loading
}) => {
  const canDouble = chips >= bet;
  const { t, language } = useLanguage();

  if (gameState !== 'PLAYER_TURN' && gameState !== 'ROUND_OVER' && gameState !== 'DEALER_TURN') {
    return null;
  }

  const doubleTooltip = !canDouble
    ? (language === 'pt' ? 'Fichas insuficientes para dobrar' : 'Insufficient chips to double')
    : (language === 'pt' ? 'Dobrar aposta e receber mais 1 carta' : 'Double bet and receive exactly 1 more card');

  return (
    <div className="action-controls-container">
      {gameState === 'PLAYER_TURN' && (
        <div className="action-buttons-group">
          <button
            onClick={onHit}
            disabled={loading}
            className="btn-dark"
          >
            {t('hit')}
          </button>
          
          <button
            onClick={onStand}
            disabled={loading}
            className="btn-gold"
          >
            {t('stand')}
          </button>

          <button
            onClick={onDoubleDown}
            disabled={loading || !canDouble}
            className="btn-dark"
            style={{ opacity: !canDouble ? 0.4 : 1 }}
            title={doubleTooltip}
          >
            {t('double')}
          </button>
        </div>
      )}

      {gameState === 'DEALER_TURN' && (
        <div className="dealer-drawing-msg glass-panel">
          {t('dealerDrawing')}
        </div>
      )}

      {gameState === 'ROUND_OVER' && (
        <button
          onClick={onNextRound}
          className="btn-gold btn-next-round pulse-glow"
        >
          {t('nextRound')}
        </button>
      )}
    </div>
  );
};
