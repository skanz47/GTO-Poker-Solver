// Card ranks (index = numeric value for comparisons)
export const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', 'T', 'J', 'Q', 'K', 'A'];
export const RANK_VALUES = { '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, 'T': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14 };
export const RANK_NAMES = { '2': '2', '3': '3', '4': '4', '5': '5', '6': '6', '7': '7', '8': '8', '9': '9', 'T': '10', 'J': 'Jack', 'Q': 'Queen', 'K': 'King', 'A': 'Ace' };

export const SUITS = ['s', 'h', 'd', 'c'];
export const SUIT_SYMBOLS = { s: '\u2660', h: '\u2665', d: '\u2666', c: '\u2663' };
export const SUIT_NAMES = { s: 'Spades', h: 'Hearts', d: 'Diamonds', c: 'Clubs' };
export const SUIT_COLORS = { s: '#1a1a2e', h: '#dc2626', d: '#2563eb', c: '#15803d' };

// Hand ranking categories (higher = better)
export const HAND_RANKS = {
  HIGH_CARD: 0,
  ONE_PAIR: 1,
  TWO_PAIR: 2,
  THREE_OF_A_KIND: 3,
  STRAIGHT: 4,
  FLUSH: 5,
  FULL_HOUSE: 6,
  FOUR_OF_A_KIND: 7,
  STRAIGHT_FLUSH: 8,
  ROYAL_FLUSH: 9,
};

export const HAND_RANK_NAMES = {
  [HAND_RANKS.HIGH_CARD]: 'High Card',
  [HAND_RANKS.ONE_PAIR]: 'One Pair',
  [HAND_RANKS.TWO_PAIR]: 'Two Pair',
  [HAND_RANKS.THREE_OF_A_KIND]: 'Three of a Kind',
  [HAND_RANKS.STRAIGHT]: 'Straight',
  [HAND_RANKS.FLUSH]: 'Flush',
  [HAND_RANKS.FULL_HOUSE]: 'Full House',
  [HAND_RANKS.FOUR_OF_A_KIND]: 'Four of a Kind',
  [HAND_RANKS.STRAIGHT_FLUSH]: 'Straight Flush',
  [HAND_RANKS.ROYAL_FLUSH]: 'Royal Flush',
};

// Positions (ordered by position relative to dealer)
export const POSITIONS = ['UTG', 'UTG+1', 'MP', 'MP+1', 'HJ', 'CO', 'BTN', 'SB', 'BB'];

export const POSITION_CATEGORIES = {
  UTG: 'early',
  'UTG+1': 'early',
  MP: 'middle',
  'MP+1': 'middle',
  HJ: 'middle',
  CO: 'late',
  BTN: 'late',
  SB: 'blinds',
  BB: 'blinds',
};

// Positions available by table size
export const POSITIONS_BY_TABLE_SIZE = {
  2: ['BTN', 'BB'],
  3: ['BTN', 'SB', 'BB'],
  4: ['CO', 'BTN', 'SB', 'BB'],
  5: ['HJ', 'CO', 'BTN', 'SB', 'BB'],
  6: ['MP', 'HJ', 'CO', 'BTN', 'SB', 'BB'],
  7: ['MP', 'MP+1', 'HJ', 'CO', 'BTN', 'SB', 'BB'],
  8: ['UTG+1', 'MP', 'MP+1', 'HJ', 'CO', 'BTN', 'SB', 'BB'],
  9: ['UTG', 'UTG+1', 'MP', 'MP+1', 'HJ', 'CO', 'BTN', 'SB', 'BB'],
  10: ['UTG', 'UTG+1', 'MP', 'MP+1', 'HJ', 'CO', 'BTN', 'SB', 'BB'],
};

// Pre-flop hand strength categories
export const PREFLOP_TIERS = {
  premium: [
    'AA', 'KK', 'QQ', 'JJ', 'AKs', 'AKo',
  ],
  strong: [
    'TT', '99', 'AQs', 'AQo', 'AJs', 'KQs',
  ],
  playable: [
    '88', '77', '66', '55', '44', '33', '22',
    'ATs', 'A9s', 'A8s', 'A7s', 'A6s', 'A5s', 'A4s', 'A3s', 'A2s',
    'AJo', 'ATo', 'KJs', 'KTs', 'QJs', 'QTs', 'JTs', 'T9s', '98s', '87s',
  ],
  marginal: [
    'K9s', 'K8s', 'Q9s', 'J9s', 'T8s', '97s', '86s', '76s', '65s', '54s',
    'KJo', 'KTo', 'QJo', 'JTo',
  ],
};

// Simulation counts by street
export const SIM_COUNTS = {
  preflop: 20000,
  flop: 15000,
  turn: 10000,
};
