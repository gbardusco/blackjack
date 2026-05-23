import React, { useState, useEffect } from 'react';
import { errorTracker, type ErrorLog } from '../services/errorTracker';
import { useLanguage } from '../contexts/LanguageContext';

interface ErrorLogsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const getLocalizedErrorMessage = (code: string, fallbackMessage: string, language: string) => {
  if (language === 'pt') {
    return fallbackMessage;
  }
  
  const englishMessages: Record<string, string> = {
    ERR_NET_TIMEOUT: 'The card server connection timed out (1.5s). Local offline deck has been activated.',
    ERR_NET_DECK_CREATE: 'Failed to create a new online deck. Starting game with local fallback deck.',
    ERR_NET_DRAW: 'Failed to draw cards from the server. Local offline deck generated the cards to prevent locking.',
    ERR_NET_SHUFFLE: 'Could not reshuffle cards on the server. Reshuffle was handled offline.',
    ERR_STATE_CORRUPT: 'Previous session data was invalid or corrupted. The game has restarted safely.',
    ERR_DEAL_FAIL: 'An asynchronous error occurred during card dealing. Your bet was refunded for protection.',
    ERR_SOUND_INIT: 'The browser blocked or does not support the audio synth. Sound effects are muted.',
  };
  
  return englishMessages[code] || 'An unexpected system error occurred.';
};

export const ErrorLogsModal: React.FC<ErrorLogsModalProps> = ({ isOpen, onClose }) => {
  const [logs, setLogs] = useState<ErrorLog[]>([]);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const { t, language } = useLanguage();

  useEffect(() => {
    if (isOpen) {
      return errorTracker.subscribe(setLogs);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const toggleExpand = (id: string) => {
    setExpandedLogId(expandedLogId === id ? null : id);
  };

  return (
    <div className="rules-modal-overlay">
      <div className="rules-modal glass-panel gold-border" style={{ maxWidth: '30rem' }}>
        {/* Header */}
        <div className="rules-modal-header">
          <h2 className="rules-modal-title gold-text flex items-center gap-2" style={{ border: 'none', margin: 0, padding: 0 }}>
            ⚠️ {t('titleLogs')}
          </h2>
          <button onClick={onClose} className="rules-modal-close">
            ✕
          </button>
        </div>

        {/* Logs List Container */}
        <div className="rules-content" style={{ maxHeight: '60vh', overflowY: 'auto', paddingRight: '0.25rem' }}>
          {logs.length === 0 ? (
            <div className="text-center text-gray-500 py-8 italic text-xs">
              {t('logsEmpty')}
            </div>
          ) : (
            <div className="space-y-3">
              {logs.map((log) => {
                const isExpanded = expandedLogId === log.id;
                return (
                  <div 
                    key={log.id} 
                    className="p-3 bg-black/30 border border-white/5 rounded-lg flex flex-col gap-2 transition-all"
                  >
                    {/* Log Meta Row */}
                    <div className="flex justify-between items-center text-[10px] w-full">
                      <span className="bg-red-950/60 border border-red-500/30 text-red-400 font-bold px-2 py-0.5 rounded uppercase">
                        {log.code}
                      </span>
                      <span className="text-gray-500 font-medium">
                        {log.timestamp}
                      </span>
                    </div>

                    {/* Friendly message */}
                    <p className="text-xs text-gray-200 font-medium leading-relaxed">
                      {getLocalizedErrorMessage(log.code, log.message, language)}
                    </p>

                    {/* Technical details toggle */}
                    <div className="mt-1">
                      <button
                        onClick={() => toggleExpand(log.id)}
                        className="text-[10px] text-yellow-500/80 hover:text-yellow-400 font-bold underline focus:outline-none"
                      >
                        {isExpanded 
                          ? (language === 'pt' ? 'Ocultar detalhes técnicos' : 'Hide technical details') 
                          : (language === 'pt' ? 'Exibir detalhes técnicos' : 'Show technical details')
                        }
                      </button>
                      
                      {isExpanded && (
                        <pre className="mt-2 p-2 bg-black/60 rounded text-[9px] font-mono text-red-300 border border-red-500/10 overflow-x-auto whitespace-pre-wrap">
                          {log.originalError}
                        </pre>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex justify-between items-center gap-3 mt-4 pt-3 border-t border-yellow-500/10">
          <button
            onClick={() => errorTracker.clearLogs()}
            disabled={logs.length === 0}
            className="btn-dark text-xs"
            style={{ padding: '0.5rem 1rem', opacity: logs.length === 0 ? 0.3 : 1 }}
          >
            {language === 'pt' ? 'Limpar Registros' : 'Clear Logs'}
          </button>
          
          <button
            onClick={onClose}
            className="btn-gold text-xs"
            style={{ padding: '0.5rem 1.25rem' }}
          >
            {t('logsClose')}
          </button>
        </div>
      </div>
    </div>
  );
};
