import type { ApiCard } from '../services/deckApi';
import type { Outcome } from '../hooks/useBlackjack';

/**
 * Calculates the total value of a Blackjack hand, automatically adjusting Aces.
 */
export const calculateHandValue = (cards: ApiCard[]): number => {
  let value = 0;
  let acesCount = 0;

  for (const card of cards) {
    const cardValUpper = card.value.toUpperCase();
    if (['JACK', 'QUEEN', 'KING'].includes(cardValUpper)) {
      value += 10;
    } else if (cardValUpper === 'ACE') {
      value += 11;
      acesCount += 1;
    } else {
      const numVal = parseInt(card.value, 10);
      value += isNaN(numVal) ? 10 : numVal;
    }
  }

  // Adjust Aces from 11 to 1 if we bust
  while (value > 21 && acesCount > 0) {
    value -= 10;
    acesCount -= 1;
  }

  return value;
};

interface OutcomeResult {
  outcome: Outcome;
  reward: number;
}

/**
 * Evaluates the game outcome and determines the chip reward.
 */
export const determineOutcome = (
  playerVal: number,
  dealerVal: number,
  betAmount: number
): OutcomeResult => {
  if (playerVal > 21) {
    return { outcome: 'BUST', reward: 0 };
  }
  
  if (dealerVal > 21) {
    return { outcome: 'WIN', reward: betAmount * 2 };
  }

  if (playerVal > dealerVal) {
    return { outcome: 'WIN', reward: betAmount * 2 };
  }

  if (playerVal < dealerVal) {
    return { outcome: 'LOSE', reward: 0 };
  }

  // Tie (Push)
  return { outcome: 'PUSH', reward: betAmount };
};
