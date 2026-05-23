import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { useBlackjack } from './hooks/useBlackjack';
import { Header } from './components/Header';
import { TutorialModal } from './components/TutorialModal';
import { useLanguage } from './contexts/LanguageContext';
import { Board } from './components/Board';
import { Hand } from './components/Hand';
import { BettingControls } from './components/BettingControls';
import { ActionControls } from './components/ActionControls';
import { StatusBanner } from './components/StatusBanner';
import { SettingsModal, type FeltTheme, type WoodTheme } from './components/SettingsModal';
import { StatsModal } from './components/StatsModal';
import { ToastNotification } from './components/ToastNotification';
import { BankruptcyModal } from './components/BankruptcyModal';
import { ACHIEVEMENTS } from './utils/achievements';

function App() {
  const [showTutorial, setShowTutorial] = useState(() => {
    return localStorage.getItem('blackjack_tutorial_viewed') !== 'true';
  });
  const [showSettings, setShowSettings] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [activeToastAchievement, setActiveToastAchievement] = useState<any>(null);

  const [feltTheme, setFeltTheme] = useState<FeltTheme>(() => {
    const saved = localStorage.getItem('blackjack_theme_felt');
    return (saved === 'green' || saved === 'red' || saved === 'blue' || saved === 'black') ? saved : 'green';
  });
  const [woodTheme, setWoodTheme] = useState<WoodTheme>(() => {
    const saved = localStorage.getItem('blackjack_theme_wood');
    return (saved === 'mahogany' || saved === 'oak' || saved === 'walnut') ? saved : 'mahogany';
  });

  const { t } = useLanguage();

  useEffect(() => {
    localStorage.setItem('blackjack_theme_felt', feltTheme);
  }, [feltTheme]);

  useEffect(() => {
    localStorage.setItem('blackjack_theme_wood', woodTheme);
  }, [woodTheme]);

  const onAchievementUnlock = (id: string) => {
    const ach = ACHIEVEMENTS.find(a => a.id === id);
    if (ach) {
      setActiveToastAchievement(ach);
    }
  };

  const {
    chips,
    bet,
    playerCards,
    dealerCards,
    gameState,
    outcome,
    loading,
    remainingCards,
    isOfflineMode,
    history,
    unlockedAchievementIds,
    placeBet,
    hit,
    stand,
    doubleDown,
    nextRound,
    fullReset,
    claimCourtesyChips
  } = useBlackjack(onAchievementUnlock);

  const isBankrupt = gameState === 'BETTING' && chips === 0 && bet === 0 && !loading;

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent action keyboard shortcuts if a modal is open
      if (showSettings || showStats || showTutorial) return;

      const key = e.key.toUpperCase();
      
      if (gameState === 'PLAYER_TURN') {
        if (key === ' ' || key === 'H') {
          e.preventDefault();
          hit();
        } else if (e.key === 'Enter' || key === 'S') {
          e.preventDefault();
          stand();
        } else if (key === 'D') {
          e.preventDefault();
          doubleDown();
        }
      } else if (gameState === 'ROUND_OVER') {
        if (key === ' ' || key === 'N') {
          e.preventDefault();
          nextRound();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [gameState, hit, stand, doubleDown, nextRound, showSettings, showStats, showTutorial]);

  // Trigger confetti animations on winning outcomes
  useEffect(() => {
    if (outcome === 'WIN') {
      // Standard win confetti burst
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.75 },
        colors: ['#dfac6c', '#fbe0b3', '#10b981', '#ffffff']
      });
    } else if (outcome === 'BLACKJACK') {
      // Massive dual-side firework confetti for Blackjack!
      const duration = 2.5 * 1000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 4,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.8 },
          colors: ['#dfac6c', '#fbe0b3', '#fbbf24', '#ffffff']
        });
        confetti({
          particleCount: 4,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.8 },
          colors: ['#dfac6c', '#fbe0b3', '#fbbf24', '#ffffff']
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    }
  }, [outcome]);

  // Hide the dealer's second card during the player's turn or dealing phase
  const hideDealerSecondCard = gameState === 'PLAYER_TURN' || gameState === 'DEALING';

  return (
    <div className={`casino-table wood-trim theme-felt-${feltTheme} theme-wood-${woodTheme}`}>
      
      {/* Top Header Controls & Stats */}
      <Header 
        chips={chips} 
        history={history} 
        onReset={fullReset} 
        onOpenTutorial={() => setShowTutorial(true)}
        onOpenSettings={() => setShowSettings(true)}
        onOpenStats={() => setShowStats(true)}
      />

      {/* Main Game Status Announcement Banner */}
      <StatusBanner 
        outcome={outcome} 
        isOfflineMode={isOfflineMode} 
      />

      {/* Main Casino Table Board */}
      <Board
        remainingCards={remainingCards}
        bet={bet}
        dealerHand={
          <Hand
            title={t('dealerHandTitle')}
            cards={dealerCards}
            isDealer={true}
            hideSecondCard={hideDealerSecondCard}
          />
        }
        playerHand={
          <Hand
            title={t('playerHandTitle')}
            cards={playerCards}
          />
        }
      />

      {/* Interactive Controls Overlay */}
      <div className="w-full flex flex-col items-center">
        {gameState === 'BETTING' ? (
          <BettingControls
            chips={chips}
            onPlaceBet={placeBet}
            loading={loading}
            disabled={false}
          />
        ) : (
          <ActionControls
            onHit={hit}
            onStand={stand}
            onDoubleDown={doubleDown}
            onNextRound={nextRound}
            gameState={gameState}
            chips={chips}
            bet={bet}
            loading={loading}
          />
        )}
      </div>

      {/* Guided Tour Modal Overlay */}
      <TutorialModal 
        isOpen={showTutorial} 
        onClose={() => {
          localStorage.setItem('blackjack_tutorial_viewed', 'true');
          setShowTutorial(false);
        }} 
      />

      {/* Casino Settings Modal */}
      <SettingsModal 
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        feltTheme={feltTheme}
        setFeltTheme={setFeltTheme}
        woodTheme={woodTheme}
        setWoodTheme={setWoodTheme}
      />

      {/* Player Stats & Trophies Modal */}
      <StatsModal 
        isOpen={showStats}
        onClose={() => setShowStats(false)}
        history={history}
        unlockedAchievementIds={unlockedAchievementIds}
      />

      {/* Achievement Unlock Toast Notification */}
      <ToastNotification 
        achievement={activeToastAchievement}
        onClose={() => setActiveToastAchievement(null)}
      />

      {/* Bankruptcy Modal */}
      <BankruptcyModal 
        isOpen={isBankrupt}
        onClaimGift={claimCourtesyChips}
        onFullReset={fullReset}
      />
    </div>
  );
}

export default App;
