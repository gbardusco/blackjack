import { errorTracker } from './errorTracker';

export interface ApiCard {
  code: string;
  image: string;
  images: {
    svg: string;
    png: string;
  };
  value: string;
  suit: string;
}

export interface DeckResponse {
  deck_id: string;
  remaining: number;
  shuffled: boolean;
  success: boolean;
  isOffline?: boolean;
}

export interface DrawResponse {
  cards: ApiCard[];
  remaining: number;
  success: boolean;
  deck_id: string;
}

// Global flag to track connection status
let isOfflineMode = false;

// Mock database in-memory for offline fallback
const mockDecksStore: Record<string, { cards: ApiCard[]; remaining: number }> = {};

// Helper to check connection status
export const isOffline = () => isOfflineMode;
export const setOffline = (offline: boolean) => {
  isOfflineMode = offline;
};

// Custom Fetch with Timeout to prevent DNS/API hanging
const fetchWithTimeout = async (url: string, options: RequestInit = {}, timeout = 1500): Promise<Response> => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
};

// Generate standard cards for one deck
const generateSingleDeck = (): ApiCard[] => {
  const suits = ['SPADES', 'DIAMONDS', 'CLUBS', 'HEARTS'];
  const suitCodes = { SPADES: 'S', DIAMONDS: 'D', CLUBS: 'C', HEARTS: 'H' };
  
  const values = [
    { name: 'ACE', code: 'A' },
    { name: '2', code: '2' },
    { name: '3', code: '3' },
    { name: '4', code: '4' },
    { name: '5', code: '5' },
    { name: '6', code: '6' },
    { name: '7', code: '7' },
    { name: '8', code: '8' },
    { name: '9', code: '9' },
    { name: '10', code: '0' },
    { name: 'JACK', code: 'J' },
    { name: 'QUEEN', code: 'Q' },
    { name: 'KING', code: 'K' }
  ];

  const deck: ApiCard[] = [];

  for (const suit of suits) {
    const sCode = suitCodes[suit as keyof typeof suitCodes];
    for (const val of values) {
      const code = `${val.code}${sCode}`;
      deck.push({
        code,
        image: `https://deckofcardsapi.com/static/img/${code}.png`,
        images: {
          png: `https://deckofcardsapi.com/static/img/${code}.png`,
          svg: `https://deckofcardsapi.com/static/img/${code}.svg`
        },
        value: val.name,
        suit
      });
    }
  }

  return deck;
};

// Fisher-Yates Shuffle
const shuffleArray = <T>(array: T[]): T[] => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

// Create a local offline deck
const createLocalDeck = (deckCount: number): DeckResponse => {
  const deckId = `offline_${Math.random().toString(36).substring(2, 11)}`;
  let cards: ApiCard[] = [];
  
  for (let i = 0; i < deckCount; i++) {
    cards = cards.concat(generateSingleDeck());
  }
  
  cards = shuffleArray(cards);
  
  mockDecksStore[deckId] = {
    cards,
    remaining: cards.length
  };

  return {
    deck_id: deckId,
    remaining: cards.length,
    shuffled: true,
    success: true,
    isOffline: true
  };
};

export const deckApi = {
  // Initialize a new deck (calls API, falls back to offline if fails)
  async createDeck(deckCount: number = 6): Promise<DeckResponse> {
    if (isOfflineMode) {
      return createLocalDeck(deckCount);
    }

    try {
      const response = await fetchWithTimeout(`https://deckofcardsapi.com/api/deck/new/shuffle/?deck_count=${deckCount}`);
      if (!response.ok) throw new Error("HTTP error " + response.status);
      const data = await response.json();
      return {
        deck_id: data.deck_id,
        remaining: data.remaining,
        shuffled: data.shuffled,
        success: data.success,
        isOffline: false
      };
    } catch (error) {
      const isTimeout = error instanceof Error && error.name === 'AbortError';
      const code = isTimeout ? 'ERR_NET_TIMEOUT' : 'ERR_NET_DECK_CREATE';
      errorTracker.addLog(code, error);
      console.warn(`DeckOfCards API unreachable. Logged ${code}. Switching to offline fallback.`, error);
      
      isOfflineMode = true;
      return createLocalDeck(deckCount);
    }
  },

  // Draw cards from a deck
  async drawCards(deckId: string, count: number = 1): Promise<DrawResponse> {
    // If it's a mock/offline deck, or we are in offline mode, draw locally
    if (deckId.startsWith('offline_') || isOfflineMode) {
      // Find the deck or create it if missing (recovery)
      if (!mockDecksStore[deckId]) {
        createLocalDeck(6); // Generate a default fallback
        deckId = Object.keys(mockDecksStore)[0] || 'offline_default';
      }
      
      const deck = mockDecksStore[deckId];
      const drawn: ApiCard[] = [];
      
      for (let i = 0; i < count; i++) {
        if (deck.cards.length === 0) break;
        const card = deck.cards.pop();
        if (card) {
          drawn.push(card);
        }
      }
      
      deck.remaining = deck.cards.length;
      
      return {
        cards: drawn,
        remaining: deck.remaining,
        success: true,
        deck_id: deckId
      };
    }

    try {
      const response = await fetchWithTimeout(`https://deckofcardsapi.com/api/deck/${deckId}/draw/?count=${count}`);
      if (!response.ok) throw new Error("HTTP error " + response.status);
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || "Failed to draw cards");
      }
      return {
        cards: data.cards,
        remaining: data.remaining,
        success: true,
        deck_id: deckId
      };
    } catch (error) {
      const isTimeout = error instanceof Error && error.name === 'AbortError';
      const code = isTimeout ? 'ERR_NET_TIMEOUT' : 'ERR_NET_DRAW';
      errorTracker.addLog(code, error);
      console.warn(`Draw failed/timeout. Logged ${code}. Attempting recovery draw offline.`, error);
      
      // Upgrade to offline mode
      isOfflineMode = true;
      
      // Populate offline storage with a new deck and draw from it
      const fallbackDeck = createLocalDeck(6);
      return deckApi.drawCards(fallbackDeck.deck_id, count);
    }
  },

  // Reshuffle the deck
  async shuffleDeck(deckId: string): Promise<DeckResponse> {
    if (deckId.startsWith('offline_') || isOfflineMode) {
      let cards: ApiCard[] = [];
      for (let i = 0; i < 6; i++) {
        cards = cards.concat(generateSingleDeck());
      }
      cards = shuffleArray(cards);
      
      mockDecksStore[deckId] = {
        cards,
        remaining: cards.length
      };

      return {
        deck_id: deckId,
        remaining: cards.length,
        shuffled: true,
        success: true,
        isOffline: true
      };
    }

    try {
      const response = await fetchWithTimeout(`https://deckofcardsapi.com/api/deck/${deckId}/shuffle/`);
      if (!response.ok) throw new Error("HTTP error " + response.status);
      const data = await response.json();
      return {
        deck_id: data.deck_id,
        remaining: data.remaining,
        shuffled: data.shuffled,
        success: data.success,
        isOffline: false
      };
    } catch (error) {
      const isTimeout = error instanceof Error && error.name === 'AbortError';
      const code = isTimeout ? 'ERR_NET_TIMEOUT' : 'ERR_NET_SHUFFLE';
      errorTracker.addLog(code, error);
      console.warn(`Shuffle failed/timeout. Logged ${code}. Switching to offline.`, error);
      
      isOfflineMode = true;
      return createLocalDeck(6);
    }
  }
};
