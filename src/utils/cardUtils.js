import { RANK_NAMES, SUIT_SYMBOLS, SUIT_NAMES, SUIT_COLORS } from '../engine/constants';

/** Get display rank (e.g., 'T' -> '10') */
export function displayRank(rank) {
  return rank === 'T' ? '10' : rank;
}

/** Get suit symbol */
export function suitSymbol(suit) {
  return SUIT_SYMBOLS[suit] || suit;
}

/** Get suit color for CSS */
export function suitColor(suit) {
  return SUIT_COLORS[suit] || '#000';
}

/** Check if suit is red */
export function isRedSuit(suit) {
  return suit === 'h' || suit === 'd';
}

/** Card display string like "A♠" */
export function cardDisplay(card) {
  if (!card) return '';
  return displayRank(card.rank) + suitSymbol(card.suit);
}

/** Get all used cards from game state for duplicate prevention */
export function getUsedCards(holeCards, communityCards) {
  return [...holeCards, ...communityCards].filter(Boolean);
}

/** Check if a card is in the used cards list */
export function isCardUsed(card, usedCards) {
  return usedCards.some((c) => c && c.rank === card.rank && c.suit === card.suit);
}
