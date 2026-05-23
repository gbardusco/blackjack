import React from 'react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="rules-modal-overlay">
      <div className="rules-modal glass-panel gold-border" style={{ maxWidth: '22rem', padding: '1.25rem' }}>
        {/* Header */}
        <div className="rules-modal-header" style={{ marginBottom: '10px' }}>
          <h3 className="rules-modal-title gold-text" style={{ fontSize: '1.1rem', margin: 0 }}>
            {title}
          </h3>
          <button onClick={onCancel} className="rules-modal-close" style={{ fontSize: '1.1rem' }}>
            ✕
          </button>
        </div>

        {/* Message Content */}
        <div style={{ margin: '14px 0', fontSize: '0.8rem', color: '#d1d5db', lineHeight: 1.45 }}>
          {message}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center" style={{ gap: '0.75rem', marginTop: '16px' }}>
          <button
            onClick={onCancel}
            className="btn-dark"
            style={{
              flex: 1,
              padding: '0.55rem 0',
              fontSize: '0.75rem',
              cursor: 'pointer',
            }}
          >
            {cancelText}
          </button>

          <button
            onClick={onConfirm}
            className="btn-gold"
            style={{
              flex: 1.2,
              padding: '0.55rem 0',
              fontSize: '0.75rem',
              cursor: 'pointer',
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};
