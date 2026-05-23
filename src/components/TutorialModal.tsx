import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface TourStep {
  selector: string;
  title: string;
  content: React.ReactNode;
}

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({ isOpen, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [tooltipStyle, setTooltipStyle] = useState<React.CSSProperties>({});
  const highlightedElementRef = useRef<Element | null>(null);
  const { t, language } = useLanguage();

  const steps: TourStep[] = [
    {
      selector: '', // Center screen
      title: language === 'pt' ? 'Bem-vindo ao Grand Royale!' : 'Welcome to Grand Royale!',
      content: (
        <div className="space-y-3">
          <p>
            {language === 'pt'
              ? 'Você acaba de entrar no cassino clássico de 21 (Blackjack). O seu objetivo é simples:'
              : 'You have just entered the classic 21 (Blackjack) casino. Your goal is simple:'}
          </p>
          <div className="p-3 bg-white/5 rounded border border-yellow-500/10 text-yellow-100" style={{ margin: '8px 0', padding: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', border: '1px solid rgba(234,179,8,0.2)' }}>
            <strong>
              {language === 'pt'
                ? 'Chegue o mais próximo possível de 21 pontos'
                : 'Get as close to 21 points as possible'}
            </strong>{' '}
            {language === 'pt'
              ? 'sem ultrapassar (estourar), tendo uma pontuação maior do que a Banca (Dealer).'
              : 'without going over (busting), having a higher score than the Dealer.'}
          </div>
          <p>
            {language === 'pt'
              ? 'Se você passar de 21 pontos, você "estoura" e perde a aposta automaticamente.'
              : 'If you exceed 21 points, you bust and automatically lose your bet.'}
          </p>
        </div>
      ),
    },
    {
      selector: '.casino-header',
      title: language === 'pt' ? 'Painel de Status' : 'Status Panel',
      content: (
        <div className="space-y-3">
          <p>
            {language === 'pt'
              ? 'Aqui na parte superior você acompanha suas estatísticas e fichas em tempo real:'
              : 'Here at the top you can track your stats and chips in real-time:'}
          </p>
          <ul className="list-disc pl-4 space-y-1" style={{ paddingLeft: '1.25rem', marginTop: '6px' }}>
            <li>
              <strong>{language === 'pt' ? 'Seu Saldo:' : 'Your Balance:'}</strong>{' '}
              {language === 'pt'
                ? 'Exibe o montante total de fichas disponíveis.'
                : 'Displays the total amount of available chips.'}
            </li>
            <li>
              <strong>{language === 'pt' ? 'Estatísticas:' : 'Stats:'}</strong>{' '}
              {language === 'pt'
                ? 'Mostra suas vitórias, derrotas da Banca, empates e aproveitamento (Win Rate).'
                : 'Shows your wins, dealer wins, ties, and win rate percentage.'}
            </li>
          </ul>
        </div>
      ),
    },
    {
      selector: '.bet-circle',
      title: language === 'pt' ? 'Área de Aposta Central' : 'Central Betting Spot',
      content: (
        <div className="space-y-3">
          <p>
            {language === 'pt'
              ? 'Este círculo no centro da mesa de feltro exibe a sua aposta ativa:'
              : 'This circle in the center of the felt table displays your active bet:'}
          </p>
          <ul className="list-disc pl-4 space-y-1" style={{ paddingLeft: '1.25rem', marginTop: '6px' }}>
            <li>
              {language === 'pt'
                ? 'Mostra "Vazio" quando você ainda não apostou.'
                : 'Shows "Empty" when you have not bet yet.'}
            </li>
            <li>
              {language === 'pt'
                ? 'Exibe uma Ficha 3D com o valor apostado e o status "Ativa" após confirmar.'
                : 'Displays a 3D Chip Stack with the bet value and status "Active" after confirmation.'}
            </li>
          </ul>
        </div>
      ),
    },
    {
      selector: '.betting-controls-container',
      title: language === 'pt' ? 'Controles de Aposta' : 'Betting Controls',
      content: (
        <div className="space-y-3">
          <p>
            {language === 'pt'
              ? 'Para começar uma rodada, você define e confirma o valor de aposta aqui:'
              : 'To start a round, you set and confirm your bet amount here:'}
          </p>
          <ul className="list-disc pl-4 space-y-1" style={{ paddingLeft: '1.25rem', marginTop: '6px' }}>
            <li>
              {language === 'pt'
                ? 'Selecione as Fichas ($10, $50, $100, $500) para compor seu montante.'
                : 'Select the Chips ($10, $50, $100, $500) to build your bet amount.'}
            </li>
            <li>
              {language === 'pt'
                ? 'Use "Limpar" para zerar ou "All In" para apostar todas as suas fichas.'
                : 'Use "Clear" to reset or "All In" to risk all your chips.'}
            </li>
            <li>
              {language === 'pt'
                ? 'Clique em "Confirmar Aposta" para iniciar o jogo!'
                : 'Click "Confirm Bet" to start the game!'}
            </li>
          </ul>
        </div>
      ),
    },
    {
      selector: '.controls-buttons',
      title: language === 'pt' ? 'Opções do Jogo e Diagnósticos' : 'Game Options & Diagnostics',
      content: (
        <div className="space-y-3">
          <p>
            {language === 'pt'
              ? 'Estes botões no canto superior direito oferecem ferramentas adicionais:'
              : 'These buttons on the top right offer additional tools:'}
          </p>
          <ul className="list-disc pl-4 space-y-1" style={{ paddingLeft: '1.25rem', marginTop: '6px' }}>
            <li>
              <strong>{language === 'pt' ? 'Ajuda (?):' : 'Help (?):'}</strong>{' '}
              {language === 'pt'
                ? 'Abre este guia interativo de tour.'
                : 'Opens this interactive tour guide.'}
            </li>
            <li>
              <strong>{language === 'pt' ? 'Alerta (Triângulo):' : 'Alert (Triangle):'}</strong>{' '}
              {language === 'pt'
                ? 'Abre a central de erros e diagnósticos amigáveis da API.'
                : 'Opens the API diagnostics log and friendly errors panel.'}
            </li>
            <li>
              <strong>{language === 'pt' ? 'Som (Alto-falante):' : 'Sound (Speaker):'}</strong>{' '}
              {language === 'pt'
                ? 'Liga/desliga a sonorização sintetizada.'
                : 'Toggles the synthesized audio.'}
            </li>
            <li>
              <strong>{language === 'pt' ? 'Reset (Seta):' : 'Reset (Arrow):'}</strong>{' '}
              {language === 'pt'
                ? 'Limpa seu saldo de fichas e histórico, reiniciando com $1.000.'
                : 'Clears your chip balance and history, resetting back to $1,000.'}
            </li>
          </ul>
        </div>
      ),
    },
  ];

  // Logic to update position dynamically
  const updatePosition = () => {
    if (!isOpen) return;
    const step = steps[currentStep];

    // Clean up previous highlight
    if (highlightedElementRef.current) {
      highlightedElementRef.current.classList.remove('tour-highlight');
      highlightedElementRef.current = null;
    }

    if (!step || !step.selector) {
      // Screen centered fallback
      setTooltipStyle({
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        position: 'fixed',
      });
      return;
    }

    const element = document.querySelector(step.selector);
    if (element) {
      // Highlight new target
      element.classList.add('tour-highlight');
      highlightedElementRef.current = element;

      const rect = element.getBoundingClientRect();
      const isUpperHalf = rect.top < window.innerHeight / 2;
      const elementCenterX = rect.left + rect.width / 2;
      const tooltipWidth = 352; // max-width 22rem

      // Keep horizontal center within safe screen boundaries for desktop
      let left = elementCenterX;
      const minLeft = tooltipWidth / 2 + 16;
      const maxLeft = window.innerWidth - tooltipWidth / 2 - 16;
      left = Math.max(minLeft, Math.min(left, maxLeft));

      if (isUpperHalf) {
        // Position below highlighted element
        setTooltipStyle({
          top: `${rect.bottom + 15}px`,
          left: `${left}px`,
          transform: 'translateX(-50%)',
          position: 'fixed',
        });
      } else {
        // Position above highlighted element
        setTooltipStyle({
          top: `${rect.top - 15}px`,
          left: `${left}px`,
          transform: 'translate(-50%, -100%)',
          position: 'fixed',
        });
      }
    } else {
      // Centered fallback if element is not in DOM
      setTooltipStyle({
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        position: 'fixed',
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      updatePosition();
      
      const handleResize = () => {
        updatePosition();
      };
      
      window.addEventListener('resize', handleResize);
      return () => {
        window.removeEventListener('resize', handleResize);
      };
    }
  }, [isOpen, currentStep, language]); // added language dependency to update position if language toggles during tour

  // Clean up highlights when tour closes
  useEffect(() => {
    if (!isOpen) {
      if (highlightedElementRef.current) {
        highlightedElementRef.current.classList.remove('tour-highlight');
        highlightedElementRef.current = null;
      }
      setCurrentStep(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleClose();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleClose = () => {
    if (highlightedElementRef.current) {
      highlightedElementRef.current.classList.remove('tour-highlight');
      highlightedElementRef.current = null;
    }
    setCurrentStep(0);
    onClose();
  };

  return (
    <>
      {/* Tour semi-transparent blocker overlay */}
      <div className="tour-overlay" onClick={handleClose} />

      {/* Dynamic positioned tooltip box */}
      <div className="tour-tooltip" style={tooltipStyle}>
        {/* Header */}
        <div className="rules-modal-header" style={{ marginBottom: '8px' }}>
          <h3 className="rules-modal-title gold-text" style={{ border: 'none', padding: 0, margin: 0 }}>
            {steps[currentStep].title}
          </h3>
          <button onClick={handleClose} className="rules-modal-close" style={{ fontSize: '1rem' }}>
            ✕
          </button>
        </div>

        {/* Dynamic Content */}
        <div className="rules-content" style={{ minHeight: '130px', maxHeight: '35vh' }}>
          {steps[currentStep].content}
        </div>

        {/* Step Indicators */}
        <div className="flex justify-center" style={{ gap: '0.5rem', margin: '12px 0' }}>
          {steps.map((_, i) => (
            <span
              key={i}
              className="transition-all duration-200"
              style={{
                height: '6px',
                width: i === currentStep ? '16px' : '6px',
                borderRadius: '999px',
                backgroundColor: i === currentStep ? '#facc15' : '#4b5563',
              }}
            />
          ))}
        </div>

        {/* Footer Navigation */}
        <div className="flex justify-between items-center" style={{ gap: '0.75rem', marginTop: '4px' }}>
          <button
            onClick={handleBack}
            disabled={currentStep === 0}
            className="btn-dark"
            style={{
              flex: 1,
              padding: '0.5rem 0',
              opacity: currentStep === 0 ? 0.3 : 1,
              cursor: currentStep === 0 ? 'not-allowed' : 'pointer',
              fontSize: '0.75rem',
            }}
          >
            {t('tourBack')}
          </button>

          <button
            onClick={handleNext}
            className="btn-gold"
            style={{
              flex: 1.5,
              padding: '0.5rem 0',
              fontSize: '0.75rem',
            }}
          >
            {currentStep === steps.length - 1 ? t('tourDone') : t('tourNext')}
          </button>
        </div>
      </div>
    </>
  );
};
