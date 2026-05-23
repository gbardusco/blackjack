import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface BankruptcyModalProps {
  isOpen: boolean;
  onClaimGift: () => void;
  onFullReset: () => void;
}

export const BankruptcyModal: React.FC<BankruptcyModalProps> = ({
  isOpen,
  onClaimGift,
  onFullReset
}) => {
  const { t } = useLanguage();

  if (!isOpen) return null;

  return (
    <div className="rules-modal-overlay" style={{ zIndex: 150 }}>
      <div className="rules-modal glass-panel gold-border" style={{ maxWidth: '24rem', padding: '1.5rem', textAlign: 'center' }}>
        {/* Icon Header */}
        <div style={{ fontSize: '3rem', marginBottom: '10px' }}>
          💸
        </div>

        {/* Title */}
        <h3 className="rules-modal-title gold-text" style={{ fontSize: '1.25rem', marginBottom: '12px', border: 'none', padding: 0 }}>
          {t('bankruptcyTitle')}
        </h3>

        {/* Body Text */}
        <p style={{ fontSize: '0.75rem', color: '#d1d5db', lineHeight: 1.5, marginBottom: '20px' }}>
          {t('bankruptcyMsg')}
        </p>

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            onClick={onClaimGift}
            className="btn-gold pulse-glow"
            style={{
              padding: '0.65rem 0',
              fontSize: '0.8rem',
              fontWeight: 'bold',
              width: '100%',
              borderRadius: '6px',
              cursor: 'pointer',
              border: '1px solid #fbe0b3'
            }}
          >
            {t('bankruptcyGift')}
          </button>

          <button
            onClick={onFullReset}
            className="btn-dark"
            style={{
              padding: '0.6rem 0',
              fontSize: '0.75rem',
              width: '100%',
              borderRadius: '6px',
              cursor: 'pointer',
              border: '1px solid rgba(223, 172, 108, 0.2)'
            }}
          >
            {t('bankruptcyReset')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BankruptcyModal;
