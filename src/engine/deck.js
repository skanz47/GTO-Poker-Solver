import { RANKS, SUITS } from './constants';

/**
 * Create a card object from rank and suit strings.
 * Card format: { rank: 'A', suit: 's' } represents Ace of Spades
 */
export function createCard(rank, suit) {
  return { rank, suit };
}

/** Convert card object to string like "As", "Kh" */
export function cardToString(card) {
  return card.rank + card.suit;
}

/** Parse string like "As" to card object */
export function stringToCard(str) {
  return { rank: str[0], suit: str[1] };
}

/** Generate a full 52-card deck */
export function createDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ rank, suit });
    }
  }
  return deck;
}

/** Check if two cards are the same */
export function cardsEqual(a, b) {
  return a.rank === b.rank && a.suit === b.suit;
}

/**
 * Remove known cards from the deck.
 * Returns a new array without the specified cards.
 */
export function removeCards(deck, cardsToRemove) {
  return deck.filter(
    (card) => !cardsToRemove.some((remove) => cardsEqual(card, remove))
  );
}

/**
 * Fisher-Yates shuffle (in-place, mutates array).
 * For performance in Monte Carlo simulations.
 */
export function shuffleDeck(deck) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    const temp = deck[i];
    deck[i] = deck[j];
    deck[j] = temp;
  }
  return deck;
}

/** Deal n cards from the top of the deck (mutates deck via splice) */
export function dealCards(deck, n) {
  return deck.splice(0, n);
}
