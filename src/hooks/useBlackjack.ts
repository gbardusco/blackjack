import { useState, useEffect, useCallback, useRef } from 'react';
import { type ApiCard, deckApi, isOffline } from '../services/deckApi';
import { soundService } from '../services/soundService';
import { errorTracker } from '../services/errorTracker';
import { calculateHandValue, determineOutcome } from '../utils/blackjackRules';

export type GameState = 'INIT' | 'BETTING' | 'DEALING' | 'PLAYER_TURN' | 'DEALER_TURN' | 'ROUND_OVER';
export type Outcome = 'WIN' | 'LOSE' | 'PUSH' | 'BLACKJACK' | 'BUST' | null;

export interface GameHistory {
  playerWins: number;
  dealerWins: number;
  pushes: number;
  blackjacks: number;
  busts: number;
  maxBet: number;
  totalBetAmount: number;
  roundsCount: number;
  balanceHistory: number[];
}

const STORAGE_KEYS = {
  DECK_ID: 'blackjack_deck_id',
  CHIPS: 'blackjack_chips',
  STATE: 'blackjack_state',
  PLAYER_CARDS: 'blackjack_player_cards',
  DEALER_CARDS: 'blackjack_dealer_cards',
  BET: 'blackjack_bet',
  OUTCOME: 'blackjack_outcome',
  HISTORY: 'blackjack_history',
};

export const useBlackjack = (onAchievementUnlock?: (id: string) => void) => {
  const [deckId, setDeckId] = useState<string | null>(null);
  const [remainingCards, setRemainingCards] = useState<number>(0);
  const [chips, setChips] = useState<number>(1000);
  const [bet, setBet] = useState<number>(0);
  const [playerCards, setPlayerCards] = useState<ApiCard[]>([]);
  const [dealerCards, setDealerCards] = useState<ApiCard[]>([]);
  const [gameState, setGameState] = useState<GameState>('INIT');
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(false);
  
  const [history, setHistory] = useState<GameHistory>({
    playerWins: 0,
    dealerWins: 0,
    pushes: 0,
    blackjacks: 0,
    busts: 0,
    maxBet: 0,
    totalBetAmount: 0,
    roundsCount: 0,
    balanceHistory: [1000]
  });

  const [unlockedAchievementIds, setUnlockedAchievementIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('blackjack_achievements');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [hadLowChips, setHadLowChips] = useState<boolean>(() => {
    return localStorage.getItem('blackjack_had_low_chips') === 'true';
  });

  const isMounted = useRef<boolean>(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const unlockAchievement = useCallback((id: string) => {
    setUnlockedAchievementIds((prev) => {
      if (prev.includes(id)) return prev;
      
      // Defer side effects outside the React render/state-dispatch phase
      setTimeout(() => {
        try {
          const saved = localStorage.getItem('blackjack_achievements');
          const currentList = saved ? JSON.parse(saved) : [];
          if (!currentList.includes(id)) {
            currentList.push(id);
            localStorage.setItem('blackjack_achievements', JSON.stringify(currentList));
          }
          soundService.playAchievement();
          if (onAchievementUnlock) {
            onAchievementUnlock(id);
          }
        } catch (e) {
          console.error("Error updating achievement:", e);
        }
      }, 0);

      return [...prev, id];
    });
  }, [onAchievementUnlock]);

  // Achievement Checkers for Chips/Balance
  useEffect(() => {
    if (chips < 50 && chips > 0) {
      setHadLowChips(true);
      localStorage.setItem('blackjack_had_low_chips', 'true');
    } else if (chips >= 1000 && hadLowChips) {
      unlockAchievement('phoenix');
    }
    
    if (chips >= 5000) {
      unlockAchievement('high_roller');
    }
  }, [chips, hadLowChips, unlockAchievement]);

  // Initialize or restore game state from localStorage safely
  useEffect(() => {
    const savedDeckId = localStorage.getItem(STORAGE_KEYS.DECK_ID);
    const savedChips = localStorage.getItem(STORAGE_KEYS.CHIPS);
    const savedState = localStorage.getItem(STORAGE_KEYS.STATE);
    const savedPlayerCards = localStorage.getItem(STORAGE_KEYS.PLAYER_CARDS);
    const savedDealerCards = localStorage.getItem(STORAGE_KEYS.DEALER_CARDS);
    const savedBet = localStorage.getItem(STORAGE_KEYS.BET);
    const savedOutcome = localStorage.getItem(STORAGE_KEYS.OUTCOME);
    const savedHistory = localStorage.getItem(STORAGE_KEYS.HISTORY);

    const initDeck = async () => {
      setLoading(true);
      try {
        const res = await deckApi.createDeck(6);
        if (isMounted.current) {
          setDeckId(res.deck_id);
          setRemainingCards(res.remaining);
          setGameState('BETTING');
          setIsOfflineMode(!!res.isOffline);
          localStorage.setItem(STORAGE_KEYS.DECK_ID, res.deck_id);
        }
      } catch (error) {
        console.error("Failed to create deck", error);
      } finally {
        if (isMounted.current) setLoading(false);
      }
    };

    try {
      if (savedChips && !isNaN(parseInt(savedChips, 10))) {
        setChips(parseInt(savedChips, 10));
      }
      
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory);
        // Map old history format to expanded history format safely
        setHistory({
          playerWins: parsed.playerWins || 0,
          dealerWins: parsed.dealerWins || 0,
          pushes: parsed.pushes || 0,
          blackjacks: parsed.blackjacks || 0,
          busts: parsed.busts || 0,
          maxBet: parsed.maxBet || 0,
          totalBetAmount: parsed.totalBetAmount || 0,
          roundsCount: parsed.roundsCount || (parsed.playerWins + parsed.dealerWins + parsed.pushes) || 0,
          balanceHistory: parsed.balanceHistory || [1000]
        });
      }

      const isValidDeckId = savedDeckId && savedDeckId !== 'null' && savedDeckId !== 'undefined';
      const isValidState = savedState && savedState !== 'INIT' && savedState !== 'DEALING' && savedState !== 'DEALER_TURN';
      
      if (isValidDeckId && isValidState) {
        setDeckId(savedDeckId);
        setGameState(savedState as GameState);
        if (savedBet) setBet(parseInt(savedBet, 10) || 0);
        if (savedPlayerCards) setPlayerCards(JSON.parse(savedPlayerCards) || []);
        if (savedDealerCards) setDealerCards(JSON.parse(savedDealerCards) || []);
        if (savedOutcome) setOutcome(savedOutcome as Outcome);
        setIsOfflineMode(isOffline());
      } else {
        initDeck();
      }
    } catch (error) {
      errorTracker.addLog('ERR_STATE_CORRUPT', error);
      console.warn("Corrupted localStorage state detected, resetting to fresh start:", error);
      localStorage.clear();
      initDeck();
    }
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    if (gameState !== 'INIT') {
      localStorage.setItem(STORAGE_KEYS.STATE, gameState);
      localStorage.setItem(STORAGE_KEYS.CHIPS, String(chips));
      localStorage.setItem(STORAGE_KEYS.BET, String(bet));
      localStorage.setItem(STORAGE_KEYS.PLAYER_CARDS, JSON.stringify(playerCards));
      localStorage.setItem(STORAGE_KEYS.DEALER_CARDS, JSON.stringify(dealerCards));
      localStorage.setItem(STORAGE_KEYS.OUTCOME, outcome || '');
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
    }
  }, [gameState, chips, bet, playerCards, dealerCards, outcome, history]);

  // Check if we need to reshuffle cards (less than 20% remaining)
  const checkReshuffle = useCallback(async (currentDeckId: string, remaining: number) => {
    if (remaining < 62) { // 20% of 312 cards
      soundService.playShuffle();
      try {
        const res = await deckApi.shuffleDeck(currentDeckId);
        setRemainingCards(res.remaining);
        setIsOfflineMode(isOffline());
      } catch (e) {
        console.error("Reshuffle failed:", e);
      }
    }
  }, []);

  // Start a new round / Reset to betting
  const nextRound = useCallback(() => {
    if (gameState !== 'ROUND_OVER') return;
    setPlayerCards([]);
    setDealerCards([]);
    setBet(0);
    setOutcome(null);
    setGameState('BETTING');
    setIsOfflineMode(isOffline());
  }, [gameState]);

  // Resolve the round outcome and apply chip reward
  const resolveRound = useCallback((
    finalDealerCards: ApiCard[],
    playerValue: number,
    finalRemaining: number,
    currentDeckId: string,
    currentBet: number
  ) => {
    if (!isMounted.current) return;

    const finalDealerVal = calculateHandValue(finalDealerCards);
    const { outcome: finalOutcome, reward: chipReward } = determineOutcome(playerValue, finalDealerVal, currentBet);

    const newChipsBalance = chips + chipReward;

    if (finalOutcome === 'WIN') {
      setHistory((prev) => ({
        ...prev,
        playerWins: prev.playerWins + 1,
        balanceHistory: [...(prev.balanceHistory || [1000]), newChipsBalance].slice(-15)
      }));
      unlockAchievement('first_win');
      if (playerCards.length >= 5) {
        unlockAchievement('five_card');
      }
      if (chips === 0 && currentBet > 0) {
        unlockAchievement('all_in_win');
      }
      soundService.playWin();
    } else if (finalOutcome === 'LOSE' || finalOutcome === 'BUST') {
      setHistory((prev) => {
        const isBust = finalOutcome === 'BUST';
        return {
          ...prev,
          dealerWins: prev.dealerWins + 1,
          busts: isBust ? prev.busts + 1 : prev.busts,
          balanceHistory: [...(prev.balanceHistory || [1000]), newChipsBalance].slice(-15)
        };
      });
      soundService.playLose();
    } else if (finalOutcome === 'PUSH') {
      setHistory((prev) => ({
        ...prev,
        pushes: prev.pushes + 1,
        balanceHistory: [...(prev.balanceHistory || [1000]), newChipsBalance].slice(-15)
      }));
      soundService.playChip();
    }

    setChips(newChipsBalance);
    setOutcome(finalOutcome);
    setGameState('ROUND_OVER');
    setRemainingCards(finalRemaining);
    setIsOfflineMode(isOffline());
    setLoading(false);
    checkReshuffle(currentDeckId, finalRemaining);
  }, [checkReshuffle, chips, playerCards.length, unlockAchievement]);

  // Execute dealer AI turn
  const executeDealerTurn = useCallback(async (
    startDeckId: string,
    initialDealerCards: ApiCard[],
    playerValue: number,
    activeBet: number
  ) => {
    let currentDealerCards = [...initialDealerCards];
    let dealerVal = calculateHandValue(currentDealerCards);
    let activeDeckId = startDeckId;

    const drawLoop = async () => {
      if (!isMounted.current || !activeDeckId) return;

      if (dealerVal < 17) {
        try {
          const res = await deckApi.drawCards(activeDeckId, 1);
          
          if (res.deck_id !== activeDeckId) {
            activeDeckId = res.deck_id;
            setDeckId(res.deck_id);
            localStorage.setItem(STORAGE_KEYS.DECK_ID, res.deck_id);
          }

          if (res.cards.length > 0) {
            soundService.playCardDraw();
            currentDealerCards = [...currentDealerCards, res.cards[0]];
            setDealerCards(currentDealerCards);
            dealerVal = calculateHandValue(currentDealerCards);
            setTimeout(drawLoop, 600);
          } else {
            resolveRound(currentDealerCards, playerValue, res.remaining, activeDeckId, activeBet);
          }
        } catch (e) {
          console.error("Dealer draw failed:", e);
          resolveRound(currentDealerCards, playerValue, remainingCards, activeDeckId, activeBet);
        }
      } else {
        resolveRound(currentDealerCards, playerValue, remainingCards, activeDeckId, activeBet);
      }
    };

    drawLoop();
  }, [resolveRound, remainingCards]);

  // Place a bet and deal cards
  const placeBet = useCallback(async (betAmount: number) => {
    console.log("Blackjack: [placeBet] triggered. Amount:", betAmount, "State:", gameState, "Deck ID:", deckId);
    if (gameState !== 'BETTING' || !deckId) {
      console.warn("Blackjack: [placeBet] Aborted. GameState or deckId invalid.", { gameState, deckId });
      return;
    }
    if (betAmount > chips || betAmount <= 0) {
      console.warn("Blackjack: [placeBet] Aborted. Invalid bet amount relative to chips.", { betAmount, chips });
      return;
    }

    setLoading(true);
    setGameState('DEALING');
    
    const nextChips = chips - betAmount;
    setChips(nextChips);
    setBet(betAmount);

    setHistory((prev) => ({
      ...prev,
      totalBetAmount: prev.totalBetAmount + betAmount,
      maxBet: Math.max(prev.maxBet || 0, betAmount),
      roundsCount: prev.roundsCount + 1
    }));

    try {
      soundService.playChip();
      console.log("Blackjack: [placeBet] Drawing 4 cards...");
      const res = await deckApi.drawCards(deckId, 4);
      console.log("Blackjack: [placeBet] Draw completed. Response:", res);
      setRemainingCards(res.remaining);
      setIsOfflineMode(isOffline());

      let activeDeckId = deckId;
      if (res.deck_id !== deckId) {
        console.log("Blackjack: [placeBet] Deck ID changed. Updating from", deckId, "to", res.deck_id);
        activeDeckId = res.deck_id;
        setDeckId(res.deck_id);
        localStorage.setItem(STORAGE_KEYS.DECK_ID, res.deck_id);
      }

      const drawnCards = res.cards;
      if (drawnCards.length < 4) {
        throw new Error("Not enough cards drawn");
      }

      const dealSequence = async () => {
        try {
          console.log("Blackjack: [dealSequence] starting step-by-step dealing...");
          if (!isMounted.current) {
            console.warn("Blackjack: [dealSequence] Aborted. Component not mounted.");
            return;
          }
          
          console.log("Blackjack: [dealSequence] Step 1: 1st card to player:", drawnCards[0]);
          setPlayerCards([drawnCards[0]]);
          soundService.playCardDraw();
          await new Promise((r) => setTimeout(r, 250));

          if (!isMounted.current) {
            console.warn("Blackjack: [dealSequence] Aborted at step 2. Component not mounted.");
            return;
          }
          console.log("Blackjack: [dealSequence] Step 2: 1st card to dealer:", drawnCards[1]);
          setDealerCards([drawnCards[1]]);
          soundService.playCardDraw();
          await new Promise((r) => setTimeout(r, 250));

          if (!isMounted.current) {
            console.warn("Blackjack: [dealSequence] Aborted at step 3. Component not mounted.");
            return;
          }
          console.log("Blackjack: [dealSequence] Step 3: 2nd card to player:", drawnCards[2]);
          setPlayerCards([drawnCards[0], drawnCards[2]]);
          soundService.playCardDraw();
          await new Promise((r) => setTimeout(r, 250));

          if (!isMounted.current) {
            console.warn("Blackjack: [dealSequence] Aborted at step 4. Component not mounted.");
            return;
          }
          console.log("Blackjack: [dealSequence] Step 4: 2nd card to dealer:", drawnCards[3]);
          setDealerCards([drawnCards[1], drawnCards[3]]);
          soundService.playCardDraw();
          await new Promise((r) => setTimeout(r, 250));

          if (!isMounted.current) {
            console.warn("Blackjack: [dealSequence] Aborted at step 5. Component not mounted.");
            return;
          }

          console.log("Blackjack: [dealSequence] Step 5: Checking scores and blackjack");
          const playerVal = calculateHandValue([drawnCards[0], drawnCards[2]]);
          const dealerVal = calculateHandValue([drawnCards[1], drawnCards[3]]);

          if (playerVal === 21) {
            if (dealerVal === 21) {
              const pushChips = nextChips + betAmount;
              setChips(pushChips);
              setOutcome('PUSH');
              setHistory((prev) => ({
                ...prev,
                pushes: prev.pushes + 1,
                balanceHistory: [...(prev.balanceHistory || [1000]), pushChips].slice(-15)
              }));
              soundService.playChip();
            } else {
              const payoff = Math.floor(betAmount * 2.5);
              const winChips = nextChips + payoff;
              setChips(winChips);
              setOutcome('BLACKJACK');
              setHistory((prev) => ({
                ...prev,
                playerWins: prev.playerWins + 1,
                blackjacks: prev.blackjacks + 1,
                balanceHistory: [...(prev.balanceHistory || [1000]), winChips].slice(-15)
              }));
              unlockAchievement('first_win');
              unlockAchievement('pure_blackjack');
              if (nextChips === 0) {
                unlockAchievement('all_in_win');
              }
              soundService.playBlackjack();
            }
            setGameState('ROUND_OVER');
            checkReshuffle(activeDeckId, res.remaining);
          } else {
            setGameState('PLAYER_TURN');
          }
          setLoading(false);
        } catch (error) {
          errorTracker.addLog('ERR_DEAL_FAIL', error);
          console.error("Error inside dealSequence:", error);
          setChips(chips); // Refund
          setBet(0);
          setGameState('BETTING');
          setLoading(false);
        }
      };

      dealSequence();

    } catch (e) {
      errorTracker.addLog('ERR_DEAL_FAIL', e);
      console.error("Error during initial deal:", e);
      setChips(chips); // Refund
      setBet(0);
      setGameState('BETTING');
      setLoading(false);
    }
  }, [chips, deckId, gameState, checkReshuffle, unlockAchievement]);

  // Player hits (draws a card)
  const hit = useCallback(async () => {
    if (gameState !== 'PLAYER_TURN' || !deckId || loading) return;

    setLoading(true);
    try {
      const res = await deckApi.drawCards(deckId, 1);
      setRemainingCards(res.remaining);
      setIsOfflineMode(isOffline());

      let activeDeckId = deckId;
      if (res.deck_id !== deckId) {
        activeDeckId = res.deck_id;
        setDeckId(res.deck_id);
        localStorage.setItem(STORAGE_KEYS.DECK_ID, res.deck_id);
      }

      if (res.cards.length > 0) {
        soundService.playCardDraw();
        const newPlayerCards = [...playerCards, res.cards[0]];
        setPlayerCards(newPlayerCards);

        const newPlayerVal = calculateHandValue(newPlayerCards);
        if (newPlayerVal > 21) {
          setOutcome('BUST');
          setHistory((prev) => ({
            ...prev,
            dealerWins: prev.dealerWins + 1,
            busts: prev.busts + 1,
            balanceHistory: [...(prev.balanceHistory || [1000]), chips].slice(-15)
          }));
          setGameState('ROUND_OVER');
          soundService.playLose();
          checkReshuffle(activeDeckId, res.remaining);
        }
      }
    } catch (e) {
      console.error("Error drawing hit card:", e);
    } finally {
      setLoading(false);
    }
  }, [deckId, playerCards, gameState, loading, checkReshuffle, chips]);

  // Player stands
  const stand = useCallback(async () => {
    if (gameState !== 'PLAYER_TURN' || !deckId || loading) return;

    setGameState('DEALER_TURN');
    setLoading(true);

    const playerVal = calculateHandValue(playerCards);
    executeDealerTurn(deckId, dealerCards, playerVal, bet);
  }, [deckId, dealerCards, playerCards, bet, gameState, loading, executeDealerTurn]);

  // Player doubles down
  const doubleDown = useCallback(async () => {
    if (gameState !== 'PLAYER_TURN' || !deckId || loading) return;
    if (chips < bet) return;

    setLoading(true);
    const addedBet = bet;
    const nextChips = chips - addedBet;
    setChips(nextChips);
    const finalBet = bet * 2;
    setBet(finalBet);

    setHistory((prev) => ({
      ...prev,
      totalBetAmount: prev.totalBetAmount + addedBet,
      maxBet: Math.max(prev.maxBet || 0, finalBet)
    }));

    try {
      soundService.playChip();
      const res = await deckApi.drawCards(deckId, 1);
      setRemainingCards(res.remaining);
      setIsOfflineMode(isOffline());

      let activeDeckId = deckId;
      if (res.deck_id !== deckId) {
        activeDeckId = res.deck_id;
        setDeckId(res.deck_id);
        localStorage.setItem(STORAGE_KEYS.DECK_ID, res.deck_id);
      }

      if (res.cards.length > 0) {
        soundService.playCardDraw();
        const newPlayerCards = [...playerCards, res.cards[0]];
        setPlayerCards(newPlayerCards);

        const newPlayerVal = calculateHandValue(newPlayerCards);
        if (newPlayerVal > 21) {
          setOutcome('BUST');
          setHistory((prev) => ({
            ...prev,
            dealerWins: prev.dealerWins + 1,
            busts: prev.busts + 1,
            balanceHistory: [...(prev.balanceHistory || [1000]), nextChips].slice(-15)
          }));
          setGameState('ROUND_OVER');
          soundService.playLose();
          setLoading(false);
          checkReshuffle(activeDeckId, res.remaining);
        } else {
          setGameState('DEALER_TURN');
          setTimeout(() => {
            executeDealerTurn(activeDeckId, dealerCards, newPlayerVal, finalBet);
          }, 600);
        }
      }
    } catch (e) {
      console.error("Error during double down:", e);
      setLoading(false);
    }
  }, [deckId, playerCards, dealerCards, bet, chips, gameState, loading, checkReshuffle, executeDealerTurn]);

  // Full reset
  const fullReset = useCallback(async () => {
    setLoading(true);
    soundService.playShuffle();
    try {
      localStorage.clear();
      setChips(1000);
      setBet(0);
      setPlayerCards([]);
      setDealerCards([]);
      setOutcome(null);
      setHistory({
        playerWins: 0,
        dealerWins: 0,
        pushes: 0,
        blackjacks: 0,
        busts: 0,
        maxBet: 0,
        totalBetAmount: 0,
        roundsCount: 0,
        balanceHistory: [1000]
      });
      setUnlockedAchievementIds([]);
      setHadLowChips(false);
      
      const res = await deckApi.createDeck(6);
      setDeckId(res.deck_id);
      setRemainingCards(res.remaining);
      setGameState('BETTING');
      setIsOfflineMode(!!res.isOffline);
      localStorage.setItem(STORAGE_KEYS.DECK_ID, res.deck_id);
    } catch (e) {
      console.error("Reset failed:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  // Claim courtesy chips when bankrupt
  const claimCourtesyChips = useCallback(() => {
    if (chips === 0 && bet === 0 && gameState === 'BETTING') {
      setChips(500);
      soundService.playChip();
      setHistory((prev) => ({
        ...prev,
        balanceHistory: [...(prev.balanceHistory || [1000]), 500].slice(-15)
      }));
    }
  }, [chips, bet, gameState]);

  return {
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
    claimCourtesyChips,
  };
};
