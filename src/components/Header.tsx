import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, RotateCcw, HelpCircle, AlertTriangle, Settings, BarChart2 } from 'lucide-react';
import { soundService } from '../services/soundService';
import { ErrorLogsModal } from './ErrorLogsModal';
import { ConfirmModal } from './ConfirmModal';
import { useLanguage } from '../contexts/LanguageContext';
import { errorTracker } from '../services/errorTracker';
import type { GameHistory } from '../hooks/useBlackjack';

interface HeaderProps {
  chips: number;
  history: GameHistory;
  onReset: () => void;
  onOpenTutorial: () => void;
  onOpenSettings: () => void;
  onOpenStats: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  chips, 
  history, 
  onReset, 
  onOpenTutorial,
  onOpenSettings,
  onOpenStats
}) => {
  const { language, setLanguage, t } = useLanguage();
  const [muted, setMuted] = useState(soundService.isMuted());
  const [showLogs, setShowLogs] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [logsCount, setLogsCount] = useState(0);

  // Subscribe to error logs to count exceptions
  useEffect(() => {
    return errorTracker.subscribe((logs) => setLogsCount(logs.length));
  }, []);

  const toggleMute = () => {
    const nextMuted = !muted;
    soundService.setMuted(nextMuted);
    setMuted(nextMuted);
    soundService.playChip();
  };

  const handleResetClick = () => {
    setShowResetConfirm(true);
  };

  const totalRounds = history.playerWins + history.dealerWins + history.pushes;
  const winRate = totalRounds > 0 
    ? Math.round((history.playerWins / totalRounds) * 100) 
    : 0;

  return (
    <header className="casino-header glass-panel">
      {/* Brand Logo */}
      <div className="header-logo">
        <h1 className="gold-text" style={{ fontSize: '1.75rem', lineHeight: 1 }}>
          Grand Royale
        </h1>
        <span style={{ fontSize: '10px', letterSpacing: '0.2em', color: 'rgba(223, 172, 108, 0.8)', fontWeight: 'bold', textTransform: 'uppercase', marginTop: '4px' }}>
          {t('brandSub')}
        </span>
      </div>

      {/* Stats Display */}
      <div className="header-stats">
        <div className="stat-block">
          <p className="stat-label">{t('you')}</p>
          <p className="stat-val win">{history.playerWins}</p>
        </div>
        <div className="stats-divider"></div>
        <div className="stat-block">
          <p className="stat-label">{t('dealer')}</p>
          <p className="stat-val lose">{history.dealerWins}</p>
        </div>
        <div className="stats-divider"></div>
        <div className="stat-block">
          <p className="stat-label">{t('pushes')}</p>
          <p className="stat-val push">{history.pushes}</p>
        </div>
        <div className="stats-divider"></div>
        <div className="stat-block">
          <p className="stat-label">{t('winRate')}</p>
          <p className="stat-val rate">{winRate}%</p>
        </div>
      </div>

      {/* Balance & Controls */}
      <div className="header-controls">
        {/* Chip Balance Info */}
        <div className="balance-display">
          <span className="balance-label">{t('yourBalance')}</span>
          <span className="balance-val">
            ${chips.toLocaleString()}
          </span>
        </div>

        {/* Action Controls */}
        <div className="controls-buttons">
          {/* Language Selector Toggle */}
          <button
            onClick={() => setLanguage(language === 'pt' ? 'en' : 'pt')}
            title={t('tooltipLang')}
            style={{ fontWeight: 'bold', fontSize: '9px', minWidth: '28px', textTransform: 'uppercase', padding: '0.35rem 0.5rem' }}
          >
            {language}
          </button>

          <button
            onClick={onOpenTutorial}
            title={t('tooltipTutorial')}
          >
            <HelpCircle size={16} />
          </button>

          {/* Stats & Trophies Button */}
          <button
            onClick={onOpenStats}
            title={t('statsTitle')}
          >
            <BarChart2 size={16} />
          </button>

          {/* Settings Button */}
          <button
            onClick={onOpenSettings}
            title={t('settingsTitle')}
          >
            <Settings size={16} />
          </button>
          
          <button
            onClick={() => setShowLogs(true)}
            style={{ position: 'relative' }}
            title={t('tooltipLogs')}
          >
            <AlertTriangle 
              size={16} 
              className={logsCount > 0 ? 'text-red-400 animate-pulse' : ''} 
              style={{ color: logsCount > 0 ? '#f87171' : undefined }}
            />
            {logsCount > 0 && (
              <span 
                style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-4px',
                  backgroundColor: '#dc2626',
                  color: 'white',
                  borderRadius: '50%',
                  fontSize: '7px',
                  width: '12px',
                  height: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  lineHeight: 1
                }}
              >
                {logsCount}
              </span>
            )}
          </button>

          <button
            onClick={toggleMute}
            title={muted ? t('tooltipSoundOff') : t('tooltipSoundOn')}
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>

          <button
            onClick={handleResetClick}
            className="btn-reset-danger"
            title={t('tooltipReset')}
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      {/* Diagnostic Logs Modal */}
      <ErrorLogsModal
        isOpen={showLogs}
        onClose={() => setShowLogs(false)}
      />

      {/* Custom Confirmation Modal */}
      <ConfirmModal
        isOpen={showResetConfirm}
        title={t('resetTitle')}
        message={t('resetMessage')}
        confirmText={t('resetConfirm')}
        cancelText={t('resetCancel')}
        onConfirm={() => {
          setShowResetConfirm(false);
          onReset();
        }}
        onCancel={() => setShowResetConfirm(false)}
      />
    </header>
  );
};
