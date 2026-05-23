import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface BettingControlsProps {
  chips: number;
  onPlaceBet: (amount: number) => void;
  loading: boolean;
  disabled: boolean;
}

export const BettingControls: React.FC<BettingControlsProps> = ({
  chips,
  onPlaceBet,
  loading,
  disabled
}) => {
  const [currentBet, setCurrentBet] = useState<number>(0);
  const { t, language } = useLanguage();

  // Reset local bet if chips change drastically (e.g. game reset)
  useEffect(() => {
    if (chips === 1000 && currentBet > 1000) {
      setCurrentBet(0);
    }
  }, [chips]);

  const addChip = (value: number) => {
    if (disabled || loading) return;
    setCurrentBet((prev) => {
      const next = prev + value;
      return next <= chips ? next : prev;
    });
  };

  const handleClear = () => {
    if (disabled || loading) return;
    setCurrentBet(0);
  };

  const handleAllIn = () => {
    if (disabled || loading) return;
    setCurrentBet(chips);
  };

  const handleConfirm = () => {
    if (disabled || loading || currentBet <= 0) return;
    onPlaceBet(currentBet);
    setCurrentBet(0); // clear local selection after placement
  };

  const chipValues = [
    { value: 10, className: 'chip-10' },
    { value: 50, className: 'chip-50' },
    { value: 100, className: 'chip-100' },
    { value: 500, className: 'chip-500' }
  ];

  return (
    <div className="betting-controls-container glass-panel gold-border">
      <h3 className="betting-title gold-text">
        {t('placeYourBet')}
      </h3>

      {/* Selected Bet Display */}
      <div className="bet-display-block">
        <p className="bet-display-label">{t('selectedBet')}</p>
        <p className="bet-display-value">
          ${currentBet.toLocaleString()}
        </p>
        {currentBet === 0 && !disabled && (
          <p className="bet-display-prompt">
            {t('selectChipsPrompt')}
          </p>
        )}
      </div>

      {/* Casino Chips Grid */}
      <div className="chips-row">
        {chipValues.map((chip) => {
          const isAffordable = chips >= chip.value;
          const exceedsCurrentBalance = currentBet + chip.value > chips;
          const isButtonDisabled = disabled || loading || !isAffordable || exceedsCurrentBalance;

          return (
            <button
              key={chip.value}
              onClick={() => addChip(chip.value)}
              disabled={isButtonDisabled}
              className={`casino-chip ${chip.className} ${
                isButtonDisabled ? 'opacity-40 cursor-not-allowed scale-90 saturate-50' : ''
              }`}
              title={language === 'pt' ? `Adicionar $${chip.value} à aposta` : `Add $${chip.value} to bet`}
            >
              <span className="select-none font-bold">${chip.value}</span>
            </button>
          );
        })}
      </div>

      {/* Controls Action row */}
      <div className="bet-actions-row">
        <div className="bet-actions-subrow">
          <button
            onClick={handleClear}
            disabled={disabled || loading || currentBet === 0}
            className="btn-dark"
          >
            {t('clear')}
          </button>
          <button
            onClick={handleAllIn}
            disabled={disabled || loading || chips <= 0 || currentBet === chips}
            className="btn-dark"
          >
            {t('allIn')} (${chips})
          </button>
        </div>

        <button
          onClick={handleConfirm}
          disabled={disabled || loading || currentBet <= 0}
          className={`btn-gold btn-confirm-bet ${
            currentBet > 0 && !disabled ? 'pulse-glow' : ''
          }`}
        >
          {loading ? t('dealing') : t('confirmBet')}
        </button>
      </div>
    </div>
  );
};
