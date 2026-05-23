import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

export type FeltTheme = 'green' | 'red' | 'blue' | 'black';
export type WoodTheme = 'mahogany' | 'oak' | 'walnut';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  feltTheme: FeltTheme;
  setFeltTheme: (theme: FeltTheme) => void;
  woodTheme: WoodTheme;
  setWoodTheme: (theme: WoodTheme) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  feltTheme,
  setFeltTheme,
  woodTheme,
  setWoodTheme
}) => {
  const { t } = useLanguage();

  if (!isOpen) return null;

  const feltOptions: { value: FeltTheme; labelKey: 'greenCassino' | 'redRoyal' | 'blueRoyal' | 'blackOnyx'; color: string }[] = [
    { value: 'green', labelKey: 'greenCassino', color: '#145c36' },
    { value: 'red', labelKey: 'redRoyal', color: '#881337' },
    { value: 'blue', labelKey: 'blueRoyal', color: '#1e3a8a' },
    { value: 'black', labelKey: 'blackOnyx', color: '#18181b' }
  ];

  const woodOptions: { value: WoodTheme; labelKey: 'woodMahogany' | 'woodOak' | 'woodWalnut'; color: string }[] = [
    { value: 'mahogany', labelKey: 'woodMahogany', color: '#5d2518' },
    { value: 'oak', labelKey: 'woodOak', color: '#b45309' },
    { value: 'walnut', labelKey: 'woodWalnut', color: '#321008' }
  ];

  return (
    <div className="rules-modal-overlay">
      <div className="rules-modal glass-panel gold-border" style={{ maxWidth: '24rem', padding: '1.25rem' }}>
        {/* Header */}
        <div className="rules-modal-header" style={{ marginBottom: '14px' }}>
          <h3 className="rules-modal-title gold-text" style={{ fontSize: '1.1rem', margin: 0 }}>
            ⚙️ {t('settingsTitle')}
          </h3>
          <button onClick={onClose} className="rules-modal-close" style={{ fontSize: '1.1rem' }}>
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="rules-content" style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '65vh' }}>
          
          {/* Felt Color Selection */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '0.75rem', color: '#a1a1aa', fontWeight: 'bold', textTransform: 'uppercase' }}>
              {t('feltColor')}
            </span>
            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
              {feltOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setFeltTheme(opt.value)}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: opt.color,
                    border: feltTheme === opt.value ? '2.5px solid #dfac6c' : '1.5px solid rgba(255,255,255,0.2)',
                    boxShadow: feltTheme === opt.value ? '0 0 8px #dfac6c' : 'none',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    position: 'relative'
                  }}
                  title={t(opt.labelKey)}
                >
                  {feltTheme === opt.value && (
                    <span style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      color: '#dfac6c',
                      fontSize: '10px',
                      fontWeight: 'bold'
                    }}>✓</span>
                  )}
                </button>
              ))}
            </div>
            <span style={{ fontSize: '0.65rem', color: '#e5e7eb', fontStyle: 'italic', marginTop: '2px' }}>
              {t(feltOptions.find(o => o.value === feltTheme)?.labelKey || 'greenCassino')}
            </span>
          </div>

          {/* Wood Border Selection */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '4px' }}>
            <span style={{ fontSize: '0.75rem', color: '#a1a1aa', fontWeight: 'bold', textTransform: 'uppercase' }}>
              {t('woodBorder')}
            </span>
            <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
              {woodOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setWoodTheme(opt.value)}
                  className={woodTheme === opt.value ? 'btn-gold' : 'btn-dark'}
                  style={{
                    flex: 1,
                    padding: '0.45rem 0',
                    fontSize: '0.7rem',
                    border: woodTheme === opt.value ? '1.5px solid #fbe0b3' : '1px solid rgba(223,172,108,0.2)',
                    cursor: 'pointer'
                  }}
                >
                  {t(opt.labelKey)}
                </button>
              ))}
            </div>
          </div>

          {/* Keyboard Shortcuts List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid rgba(223,172,108,0.15)', paddingTop: '12px', marginTop: '4px' }}>
            <span style={{ fontSize: '0.75rem', color: '#a1a1aa', fontWeight: 'bold', textTransform: 'uppercase' }}>
              ⌨️ {t('kbdShortcuts')}
            </span>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '6px', listStyle: 'none', padding: 0, marginTop: '4px', fontSize: '0.7rem', color: '#d1d5db' }}>
              <li style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(0,0,0,0.15)', padding: '4px 8px', borderRadius: '4px' }}>
                <span>{t('hit')}</span>
                <kbd style={{ background: '#27272a', padding: '1px 5px', borderRadius: '3px', border: '1px solid #3f3f46', fontSize: '9px', fontWeight: 'bold' }}>SPACE / H</kbd>
              </li>
              <li style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(0,0,0,0.15)', padding: '4px 8px', borderRadius: '4px' }}>
                <span>{t('stand')}</span>
                <kbd style={{ background: '#27272a', padding: '1px 5px', borderRadius: '3px', border: '1px solid #3f3f46', fontSize: '9px', fontWeight: 'bold' }}>ENTER / S</kbd>
              </li>
              <li style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(0,0,0,0.15)', padding: '4px 8px', borderRadius: '4px' }}>
                <span>{t('double')}</span>
                <kbd style={{ background: '#27272a', padding: '1px 5px', borderRadius: '3px', border: '1px solid #3f3f46', fontSize: '9px', fontWeight: 'bold' }}>D</kbd>
              </li>
              <li style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(0,0,0,0.15)', padding: '4px 8px', borderRadius: '4px' }}>
                <span>{t('nextRound')}</span>
                <kbd style={{ background: '#27272a', padding: '1px 5px', borderRadius: '3px', border: '1px solid #3f3f46', fontSize: '9px', fontWeight: 'bold' }}>SPACE / N</kbd>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px', borderTop: '1px solid rgba(223,172,108,0.15)', paddingTop: '10px' }}>
          <button
            onClick={onClose}
            className="btn-gold"
            style={{
              padding: '0.45rem 1.5rem',
              fontSize: '0.75rem',
              cursor: 'pointer'
            }}
          >
            {t('logsClose')}
          </button>
        </div>
      </div>
    </div>
  );
};
