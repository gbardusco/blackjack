import React from 'react';
import type { Outcome } from '../hooks/useBlackjack';
import { useLanguage } from '../contexts/LanguageContext';

interface StatusBannerProps {
  outcome: Outcome;
  isOfflineMode: boolean;
}

export const StatusBanner: React.FC<StatusBannerProps> = ({ outcome, isOfflineMode }) => {
  const { t } = useLanguage();

  if (!outcome && !isOfflineMode) return null;

  const getBannerDetails = () => {
    switch (outcome) {
      case 'WIN':
        return {
          title: t('win'),
          subText: t('winSub'),
          bgClass: 'from-emerald-950/80 to-teal-900/80 border-emerald-500/40 text-emerald-100',
          titleColor: 'text-emerald-300 font-serif',
          glow: 'shadow-[0_0_20px_rgba(16,185,129,0.3)]',
        };
      case 'LOSE':
        return {
          title: t('lose'),
          subText: t('loseSub'),
          bgClass: 'from-red-950/80 to-rose-900/80 border-red-500/40 text-red-100',
          titleColor: 'text-red-300 font-serif',
          glow: 'shadow-[0_0_20px_rgba(239,68,68,0.2)]',
        };
      case 'PUSH':
        return {
          title: t('push'),
          subText: t('pushSub'),
          bgClass: 'from-slate-900/80 to-zinc-800/80 border-slate-500/30 text-slate-100',
          titleColor: 'text-yellow-100 font-serif',
          glow: 'shadow-[0_0_15px_rgba(148,163,184,0.15)]',
        };
      case 'BLACKJACK':
        return {
          title: t('blackjack'),
          subText: t('blackjackSub'),
          bgClass: 'from-yellow-950/80 to-amber-900/80 border-yellow-500/50 text-yellow-100',
          titleColor: 'gold-text text-3xl font-black tracking-widest',
          glow: 'shadow-[0_0_30px_rgba(245,158,11,0.5)] border-2 border-yellow-400 animate-pulse',
        };
      case 'BUST':
        return {
          title: t('bust'),
          subText: t('bustSub'),
          bgClass: 'from-red-950/90 to-amber-950/90 border-red-500/50 text-red-100',
          titleColor: 'text-red-400 font-serif',
          glow: 'shadow-[0_0_20px_rgba(220,38,38,0.3)]',
        };
      default:
        return null;
    }
  };

  const details = getBannerDetails();

  return (
    <div className="status-banner-container">
      {/* Offline Mode Alert */}
      {isOfflineMode && (
        <div className="offline-alert-badge">
          <span className="offline-dot"></span>
          {t('offlineMode')}
        </div>
      )}

      {/* Outcome Banner */}
      {details && (
        <div className={`outcome-card glass-panel ${details.bgClass} ${details.glow}`}>
          <h2 className={`outcome-title ${details.titleColor}`}>
            {details.title}
          </h2>
          <p className="outcome-subtext">
            {details.subText}
          </p>
        </div>
      )}
    </div>
  );
};
