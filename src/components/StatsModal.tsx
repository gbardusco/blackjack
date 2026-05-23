import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { ACHIEVEMENTS } from '../utils/achievements';
import { Trophy, Lock, BarChart2, TrendingUp } from 'lucide-react';
import type { GameHistory } from '../hooks/useBlackjack';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: GameHistory;
  unlockedAchievementIds: string[];
}

export const StatsModal: React.FC<StatsModalProps> = ({
  isOpen,
  onClose,
  history,
  unlockedAchievementIds
}) => {
  const { t } = useLanguage();

  if (!isOpen) return null;

  // Compute calculated metrics
  const totalRounds = history.roundsCount || 0;
  const winRate = totalRounds > 0 ? Math.round((history.playerWins / totalRounds) * 100) : 0;
  const averageBet = totalRounds > 0 ? Math.round((history.totalBetAmount || 0) / totalRounds) : 0;
  const maxBet = history.maxBet || 0;
  const blackjacksCount = history.blackjacks || 0;
  const bustsCount = history.busts || 0;

  // SVG Chart Calculations
  const balanceHistory = history.balanceHistory && history.balanceHistory.length > 0
    ? history.balanceHistory
    : [1000];

  const chartWidth = 380;
  const chartHeight = 130;
  const paddingX = 20;
  const paddingY = 15;

  const minVal = Math.min(...balanceHistory);
  const maxVal = Math.max(...balanceHistory);
  const valRange = maxVal - minVal || 1;

  const points = balanceHistory.map((val, idx) => {
    const denom = Math.max(1, balanceHistory.length - 1);
    const x = paddingX + (idx / denom) * (chartWidth - paddingX * 2);
    const y = chartHeight - paddingY - ((val - minVal) / valRange) * (chartHeight - paddingY * 2);
    return { x, y, val };
  });

  const pathD = points.length > 1
    ? `M ${points.map(p => `${p.x},${p.y}`).join(' L ')}`
    : `M ${paddingX},${chartHeight / 2} L ${chartWidth - paddingX},${chartHeight / 2}`;

  const areaD = points.length > 1
    ? `${pathD} L ${points[points.length - 1].x},${chartHeight - paddingY} L ${points[0].x},${chartHeight - paddingY} Z`
    : '';

  return (
    <div className="rules-modal-overlay">
      <div className="rules-modal glass-panel gold-border" style={{ maxWidth: '32rem', padding: '1.25rem' }}>
        {/* Header */}
        <div className="rules-modal-header" style={{ marginBottom: '12px' }}>
          <h2 className="rules-modal-title gold-text flex items-center gap-2" style={{ border: 'none', margin: 0, padding: 0 }}>
            <BarChart2 size={20} /> {t('statsTitle')}
          </h2>
          <button onClick={onClose} className="rules-modal-close">
            ✕
          </button>
        </div>

        {/* Modal Content */}
        <div className="rules-content" style={{ maxHeight: '68vh', overflowY: 'auto', paddingRight: '0.25rem', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          
          {/* Main Stats Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', textAlign: 'center' }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '6px', borderRadius: '8px', border: '1px solid rgba(223,172,108,0.1)' }}>
              <p style={{ fontSize: '8px', color: '#9ca3af', textTransform: 'uppercase' }}>{t('statWins')}</p>
              <p style={{ fontSize: '1rem', fontWeight: 'bold', color: '#34d399', fontFamily: 'var(--font-serif)' }}>{history.playerWins}</p>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '6px', borderRadius: '8px', border: '1px solid rgba(223,172,108,0.1)' }}>
              <p style={{ fontSize: '8px', color: '#9ca3af', textTransform: 'uppercase' }}>{t('statLosses')}</p>
              <p style={{ fontSize: '1rem', fontWeight: 'bold', color: '#f87171', fontFamily: 'var(--font-serif)' }}>{history.dealerWins}</p>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '6px', borderRadius: '8px', border: '1px solid rgba(223,172,108,0.1)' }}>
              <p style={{ fontSize: '8px', color: '#9ca3af', textTransform: 'uppercase' }}>{t('statPushes')}</p>
              <p style={{ fontSize: '1rem', fontWeight: 'bold', color: '#9ca3af', fontFamily: 'var(--font-serif)' }}>{history.pushes}</p>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '6px', borderRadius: '8px', border: '1px solid rgba(223,172,108,0.1)' }}>
              <p style={{ fontSize: '8px', color: '#9ca3af', textTransform: 'uppercase' }}>{t('winRate')}</p>
              <p style={{ fontSize: '1rem', fontWeight: 'bold', color: '#fbbf24', fontFamily: 'var(--font-serif)' }}>{winRate}%</p>
            </div>
          </div>

          {/* SVG Line Graph */}
          <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '10px', border: '1px solid rgba(223,172,108,0.15)' }}>
            <span style={{ fontSize: '0.7rem', color: '#a1a1aa', fontWeight: 'bold', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '8px' }}>
              <TrendingUp size={12} className="text-yellow-400" /> {t('balanceHistory')}
            </span>
            
            {balanceHistory.length < 2 ? (
              <div style={{ height: '90px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', color: '#6b7280', italic: 'true' } as React.CSSProperties}>
                Partidas insuficientes. Continue jogando para traçar o gráfico!
              </div>
            ) : (
              <div style={{ width: '100%', overflowX: 'auto' }}>
                <svg width="100%" height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`} style={{ overflow: 'visible' }}>
                  <defs>
                    <linearGradient id="chart-glow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#dfac6c" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#dfac6c" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  
                  {/* Grid Lines */}
                  <line x1={paddingX} y1={paddingY} x2={chartWidth - paddingX} y2={paddingY} stroke="rgba(255,255,255,0.03)" strokeWidth={1} />
                  <line x1={paddingX} y1={chartHeight / 2} x2={chartWidth - paddingX} y2={chartHeight / 2} stroke="rgba(255,255,255,0.03)" strokeWidth={1} />
                  <line x1={paddingX} y1={chartHeight - paddingY} x2={chartWidth - paddingX} y2={chartHeight - paddingY} stroke="rgba(255,255,255,0.05)" strokeWidth={1} strokeDasharray="3 3" />

                  {/* Gradient Area Fill */}
                  {areaD && <path d={areaD} fill="url(#chart-glow)" />}

                  {/* Line Path */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="url(#gold-light)"
                    strokeWidth={2.5}
                    style={{ stroke: '#dfac6c', filter: 'drop-shadow(0px 0px 4px rgba(223,172,108,0.5))' }}
                  />

                  {/* Dots / Points */}
                  {points.map((p, i) => (
                    <g key={i}>
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={3}
                        fill="#dfac6c"
                        stroke="#0c0d0e"
                        strokeWidth={1}
                        style={{ cursor: 'pointer' }}
                      />
                      {/* Tooltip text for first/last or peak values to keep SVG clean */}
                      {(i === 0 || i === points.length - 1) && (
                        <text
                          x={p.x}
                          y={p.y - 6}
                          fill="#fbe0b3"
                          fontSize="7px"
                          fontWeight="bold"
                          textAnchor="middle"
                        >
                          ${p.val}
                        </text>
                      )}
                    </g>
                  ))}
                </svg>
              </div>
            )}
          </div>

          {/* Advanced Stats details */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', fontSize: '0.7rem', color: '#d1d5db' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(0,0,0,0.15)', padding: '6px 10px', borderRadius: '6px' }}>
              <span>{t('statMaxBet')}</span>
              <span style={{ fontWeight: 'bold', color: '#facc15' }}>${maxBet}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(0,0,0,0.15)', padding: '6px 10px', borderRadius: '6px' }}>
              <span>{t('statAverageBet')}</span>
              <span style={{ fontWeight: 'bold', color: '#facc15' }}>${averageBet}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(0,0,0,0.15)', padding: '6px 10px', borderRadius: '6px' }}>
              <span>{t('statBlackjacks')}</span>
              <span style={{ fontWeight: 'bold', color: '#dfac6c' }}>{blackjacksCount}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(0,0,0,0.15)', padding: '6px 10px', borderRadius: '6px' }}>
              <span>{t('statBusts')}</span>
              <span style={{ fontWeight: 'bold', color: '#fca5a5' }}>{bustsCount}</span>
            </div>
          </div>

          {/* Achievements Gallery */}
          <div style={{ borderTop: '1px solid rgba(223, 172, 108, 0.15)', paddingTop: '12px' }}>
            <span style={{ fontSize: '0.75rem', color: '#a1a1aa', fontWeight: 'bold', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '8px' }}>
              <Trophy size={14} className="text-yellow-500" /> {t('trophiesTitle')} ({unlockedAchievementIds.length} / {ACHIEVEMENTS.length})
            </span>
            
            <div className="achievements-grid">
              {ACHIEVEMENTS.map((ach) => {
                const isUnlocked = unlockedAchievementIds.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px',
                      background: isUnlocked ? 'rgba(223, 172, 108, 0.05)' : 'rgba(0,0,0,0.2)',
                      border: isUnlocked ? '1.5px solid rgba(223, 172, 108, 0.3)' : '1px solid rgba(255,255,255,0.03)',
                      borderRadius: '8px',
                      opacity: isUnlocked ? 1 : 0.45,
                      boxShadow: isUnlocked ? '0 2px 10px rgba(223, 172, 108, 0.05)' : 'none',
                      transition: 'all 0.3s'
                    }}
                  >
                    <div style={{
                      fontSize: '1.25rem',
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: isUnlocked ? 'rgba(223,172,108,0.15)' : 'rgba(255,255,255,0.05)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: isUnlocked ? '1px solid rgba(223,172,108,0.3)' : 'none'
                    }}>
                      {isUnlocked ? ach.badge : <Lock size={14} className="text-gray-500" />}
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', overflow: 'hidden' }}>
                      <span style={{ fontSize: '0.7rem', fontWeight: 'bold', color: isUnlocked ? '#fbe0b3' : '#9ca3af', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                        {t(ach.titleKey)}
                      </span>
                      <span style={{ fontSize: '0.55rem', color: '#9ca3af', lineHeight: 1.25 }}>
                        {t(ach.descKey)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px', borderTop: '1px solid rgba(223, 172, 108, 0.15)', paddingTop: '10px' }}>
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
export default StatsModal;
