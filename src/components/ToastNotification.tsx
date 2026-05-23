import React, { useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Trophy } from 'lucide-react';
import type { Achievement } from '../utils/achievements';

interface ToastNotificationProps {
  achievement: Achievement | null;
  onClose: () => void;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({
  achievement,
  onClose
}) => {
  const { t } = useLanguage();

  useEffect(() => {
    if (achievement) {
      const timer = setTimeout(() => {
        onClose();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [achievement, onClose]);

  if (!achievement) return null;

  return (
    <div className="achievement-toast glass-panel gold-border animate-toast-slide">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          backgroundColor: 'rgba(223, 172, 108, 0.18)',
          border: '1.5px solid #dfac6c',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.4rem'
        }}>
          {achievement.badge}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', flex: 1 }}>
          <span style={{ fontSize: '0.6rem', color: '#dfac6c', fontWeight: 'bold', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '3px' }}>
            <Trophy size={10} /> {t('toastUnlock')}
          </span>
          <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#fff' }}>
            {t(achievement.titleKey)}
          </span>
          <span style={{ fontSize: '0.6rem', color: '#9ca3af', lineHeight: 1.2 }}>
            {t(achievement.descKey)}
          </span>
        </div>

        <button 
          onClick={onClose} 
          style={{
            background: 'none',
            border: 'none',
            color: '#6b7280',
            fontSize: '0.85rem',
            cursor: 'pointer',
            padding: '0 4px',
            alignSelf: 'flex-start',
            fontWeight: 'bold'
          }}
        >
          ✕
        </button>
      </div>
    </div>
  );
};
export default ToastNotification;
