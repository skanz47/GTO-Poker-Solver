import { RANK_VALUES, HAND_RANKS, RANK_NAMES } from './constants';

// ============================================================
// Integer card encoding for high-performance Monte Carlo
// Card = suit * 13 + rank, where rank: 0=2, 1=3, ..., 12=Ace
// suit: 0=s, 1=h, 2=d, 3=c
// ============================================================

const SUIT_MAP = { s: 0, h: 1, d: 2, c: 3 };
const SUIT_UNMAP = ['s', 'h', 'd', 'c'];
const RANK_MAP = { '2': 0, '3': 1, '4': 2, '5': 3, '6': 4, '7': 5, '8': 6, '9': 7, 'T': 8, 'J': 9, 'Q': 10, 'K': 11, 'A': 12 };

/** Convert {rank, suit} card object to integer 0-51 */
export function cardToInt(card) {
  return SUIT_MAP[card.suit] * 13 + RANK_MAP[card.rank];
}

/** Convert integer 0-51 to {rank, suit} card object */
export function intToCard(n) {
  const suit = (n / 13) | 0;
  const rank = n % 13;
  const rankChars = '23456789TJQKA';
  return { rank: rankChars[rank], suit: SUIT_UNMAP[suit] };
}

// Category multiplier: 15^5 = 759375 — separates hand categories
const CAT = 759375;

/**
 * Ultra-fast 7-card hand evaluator using integer-encoded cards.
 * Returns a single integer rank for direct comparison (higher = better).
 * No object allocation, no combination generation.
 */
export function evaluate7Fast(cards) {
  // Count rank and suit frequencies
  let r0 = 0, r1 = 0, r2 = 0, r3 = 0, r4 = 0, r5 = 0, r6 = 0;
  let r7 = 0, r8 = 0, r9 = 0, r10 = 0, r11 = 0, r12 = 0;
  let s0 = 0, s1 = 0, s2 = 0, s3 = 0;

  for (let i = 0; i < 7; i++) {
    const c = cards[i];
    const r = c % 13;
    const s = (c / 13) | 0;

    // Increment rank count
    switch (r) {
      case 0: r0++; break; case 1: r1++; break; case 2: r2++; break;
      case 3: r3++; break; case 4: r4++; break; case 5: r5++; break;
      case 6: r6++; break; case 7: r7++; break; case 8: r8++; break;
      case 9: r9++; break; case 10: r10++; break; case 11: r11++; break;
      case 12: r12++; break;
    }
    // Increment suit count
    switch (s) {
      case 0: s0++; break; case 1: s1++; break;
      case 2: s2++; break; case 3: s3++; break;
    }
  }

  // Pack rank counts into array for iteration
  const rc = [r0, r1, r2, r3, r4, r5, r6, r7, r8, r9, r10, r11, r12];

  // Build rank bitmask for straight detection
  let rankBits = 0;
  for (let i = 0; i < 13; i++) {
    if (rc[i]) rankBits |= (1 << i);
  }

  // ---- Check for flush ----
  let flushSuit = -1;
  if (s0 >= 5) flushSuit = 0;
  else if (s1 >= 5) flushSuit = 1;
  else if (s2 >= 5) flushSuit = 2;
  else if (s3 >= 5) flushSuit = 3;

  if (flushSuit >= 0) {
    // Build bitmask of flush-suited card ranks
    let flushBits = 0;
    for (let i = 0; i < 7; i++) {
      if (((cards[i] / 13) | 0) === flushSuit) {
        flushBits |= (1 << (cards[i] % 13));
      }
    }

    // Check for straight flush
    const sfHigh = findStraightHigh(flushBits);
    if (sfHigh >= 0) {
      return (sfHigh === 12 ? 9 : 8) * CAT + sfHigh; // Royal or Straight Flush
    }
  }

  // ---- Classify by rank groups (scan high to low) ----
  let quads = -1;
  let trips1 = -1, trips2 = -1;
  let pair1 = -1, pair2 = -1;

  for (let r = 12; r >= 0; r--) {
    const c = rc[r];
    if (c === 4) { quads = r; }
    else if (c === 3) { if (trips1 < 0) trips1 = r; else trips2 = r; }
    else if (c === 2) { if (pair1 < 0) pair1 = r; else if (pair2 < 0) pair2 = r; }
  }

  // ---- Four of a Kind ----
  if (quads >= 0) {
    let k = 0;
    for (let r = 12; r >= 0; r--) {
      if (r !== quads && rc[r] > 0) { k = r; break; }
    }
    return 7 * CAT + quads * 15 + k;
  }

  // ---- Full House ----
  if (trips1 >= 0) {
    let pairRank = -1;
    if (trips2 >= 0) pairRank = trips2;
    if (pair1 >= 0 && pair1 > pairRank) pairRank = pair1;

    if (pairRank >= 0) {
      return 6 * CAT + trips1 * 15 + pairRank;
    }
  }

  // ---- Flush (no straight flush) ----
  if (flushSuit >= 0) {
    let flushBits = 0;
    for (let i = 0; i < 7; i++) {
      if (((cards[i] / 13) | 0) === flushSuit) {
        flushBits |= (1 << (cards[i] % 13));
      }
    }
    return 5 * CAT + top5FromBits(flushBits);
  }

  // ---- Straight ----
  const straightHigh = findStraightHigh(rankBits);
  if (straightHigh >= 0) {
    return 4 * CAT + straightHigh;
  }

  // ---- Three of a Kind ----
  if (trips1 >= 0) {
    let k1 = 0, k2 = 0, found = 0;
    for (let r = 12; r >= 0 && found < 2; r--) {
      if (r !== trips1 && rc[r] > 0) {
        if (found === 0) k1 = r; else k2 = r;
        found++;
      }
    }
    return 3 * CAT + trips1 * 225 + k1 * 15 + k2;
  }

  // ---- Two Pair ----
  if (pair1 >= 0 && pair2 >= 0) {
    let k = 0;
    for (let r = 12; r >= 0; r--) {
      if (r !== pair1 && r !== pair2 && rc[r] > 0) { k = r; break; }
    }
    return 2 * CAT + pair1 * 225 + pair2 * 15 + k;
  }

  // ---- One Pair ----
  if (pair1 >= 0) {
    let k1 = 0, k2 = 0, k3 = 0, found = 0;
    for (let r = 12; r >= 0 && found < 3; r--) {
      if (r !== pair1 && rc[r] > 0) {
        if (found === 0) k1 = r; else if (found === 1) k2 = r; else k3 = r;
        found++;
      }
    }
    return 1 * CAT + pair1 * 3375 + k1 * 225 + k2 * 15 + k3;
  }

  // ---- High Card ----
  return top5FromBits(rankBits);
}

/** Find highest straight from a rank bitmask. Returns high card rank (0-12) or -1. */
function findStraightHigh(bits) {
  // Check from highest down: 5 consecutive bits
  for (let high = 12; high >= 4; high--) {
    const mask = 0b11111 << (high - 4);
    if ((bits & mask) === mask) return high;
  }
  // Wheel: A-2-3-4-5 = bits 12,0,1,2,3
  if ((bits & 0b1000000001111) === 0b1000000001111) return 3;
  return -1;
}

/** Extract top 5 ranks from bitmask as a comparable integer (Horner's method) */
function top5FromBits(bits) {
  let result = 0;
  let count = 0;
  for (let r = 12; r >= 0 && count < 5; r--) {
    if (bits & (1 << r)) {
      result = result * 15 + r;
      count++;
    }
  }
  return result;
}


// ============================================================
// Display evaluator (object-based, used once per calculation for UI)
// ============================================================

/**
 * Evaluate the best 5-card poker hand from up to 7 cards.
 * Returns: { category, rank, description }
 */
export function evaluateHand(cards) {
  if (cards.length < 5) return null;

  const combos = getCombinations(cards, 5);
  let bestHand = null;

  for (const combo of combos) {
    const hand = evaluate5(combo);
    if (!bestHand || hand.rank > bestHand.rank) {
      bestHand = hand;
    }
  }

  return bestHand;
}

function evaluate5(cards) {
  const values = cards.map((c) => RANK_VALUES[c.rank]).sort((a, b) => b - a);
  const suits = cards.map((c) => c.suit);
  const isFlush = suits.every((s) => s === suits[0]);
  const isStraight = checkStraightDisplay(values);

  const counts = {};
  for (const v of values) counts[v] = (counts[v] || 0) + 1;

  const groups = Object.entries(counts)
    .map(([val, count]) => ({ val: parseInt(val), count }))
    .sort((a, b) => b.count - a.count || b.val - a.val);

  let category, sortedValues, description;

  if (isFlush && isStraight) {
    const straightHigh = getStraightHighDisplay(values);
    if (straightHigh === 14) {
      category = HAND_RANKS.ROYAL_FLUSH;
      description = 'Royal Flush';
    } else {
      category = HAND_RANKS.STRAIGHT_FLUSH;
      description = `Straight Flush, ${rankName(straightHigh)} high`;
    }
    sortedValues = [straightHigh];
  } else if (groups[0].count === 4) {
    category = HAND_RANKS.FOUR_OF_A_KIND;
    sortedValues = [groups[0].val, groups[1].val];
    description = `Four of a Kind, ${rankNamePlural(groups[0].val)}`;
  } else if (groups[0].count === 3 && groups[1].count === 2) {
    category = HAND_RANKS.FULL_HOUSE;
    sortedValues = [groups[0].val, groups[1].val];
    description = `Full House, ${rankNamePlural(groups[0].val)} full of ${rankNamePlural(groups[1].val)}`;
  } else if (isFlush) {
    category = HAND_RANKS.FLUSH;
    sortedValues = values;
    description = `Flush, ${rankName(values[0])} high`;
  } else if (isStraight) {
    const straightHigh = getStraightHighDisplay(values);
    category = HAND_RANKS.STRAIGHT;
    sortedValues = [straightHigh];
    description = `Straight, ${rankName(straightHigh)} high`;
  } else if (groups[0].count === 3) {
    category = HAND_RANKS.THREE_OF_A_KIND;
    sortedValues = [groups[0].val, ...groups.slice(1).map((g) => g.val)];
    description = `Three of a Kind, ${rankNamePlural(groups[0].val)}`;
  } else if (groups[0].count === 2 && groups[1].count === 2) {
    category = HAND_RANKS.TWO_PAIR;
    const highPair = Math.max(groups[0].val, groups[1].val);
    const lowPair = Math.min(groups[0].val, groups[1].val);
    sortedValues = [highPair, lowPair, groups[2].val];
    description = `Two Pair, ${rankNamePlural(highPair)} and ${rankNamePlural(lowPair)}`;
  } else if (groups[0].count === 2) {
    category = HAND_RANKS.ONE_PAIR;
    const kickers = groups.slice(1).map((g) => g.val).sort((a, b) => b - a);
    sortedValues = [groups[0].val, ...kickers];
    description = `Pair of ${rankNamePlural(groups[0].val)}`;
  } else {
    category = HAND_RANKS.HIGH_CARD;
    sortedValues = values;
    description = `${rankName(values[0])} High`;
  }

  let rank = category * Math.pow(15, 5);
  for (let i = 0; i < sortedValues.length && i < 5; i++) {
    rank += sortedValues[i] * Math.pow(15, 4 - i);
  }

  return { category, rank, description };
}

function checkStraightDisplay(values) {
  const unique = [...new Set(values)];
  if (unique.length < 5) return false;
  if (unique[0] - unique[4] === 4) return true;
  if (unique[0] === 14 && unique[1] === 5 && unique[2] === 4 && unique[3] === 3 && unique[4] === 2) return true;
  return false;
}

function getStraightHighDisplay(values) {
  const unique = [...new Set(values)];
  if (unique[0] === 14 && unique[1] === 5) return 5;
  return unique[0];
}

function getCombinations(arr, k) {
  const result = [];
  function combine(start, combo) {
    if (combo.length === k) { result.push([...combo]); return; }
    for (let i = start; i < arr.length; i++) {
      combo.push(arr[i]);
      combine(i + 1, combo);
      combo.pop();
    }
  }
  combine(0, []);
  return result;
}

function rankName(val) {
  const entry = Object.entries(RANK_VALUES).find(([, v]) => v === val);
  return entry ? RANK_NAMES[entry[0]] : String(val);
}

function rankNamePlural(val) {
  const name = rankName(val);
  if (name === '6') return 'Sixes';
  if (name.endsWith('s')) return name + 'es';
  return name + 's';
}

// ============================================================
// Outs analysis (called once for UI, not in hot loop)
// ============================================================

export function analyzeOuts(holeCards, communityCards) {
  if (communityCards.length === 0 || communityCards.length === 5) return [];

  const allCards = [...holeCards, ...communityCards];
  const currentHand = evaluateHand(allCards);
  if (!currentHand) return [];

  const draws = [];

  // Flush draw
  const suitCounts = {};
  for (const card of allCards) {
    suitCounts[card.suit] = (suitCounts[card.suit] || 0) + 1;
  }
  for (const [suit, count] of Object.entries(suitCounts)) {
    if (count === 4 && currentHand.category < HAND_RANKS.FLUSH) {
      draws.push({ draw: 'Flush Draw', outs: 9, suit });
    }
  }

  // Straight draws
  const uniqueValues = [...new Set(allCards.map((c) => RANK_VALUES[c.rank]))].sort((a, b) => a - b);
  if (uniqueValues.includes(14)) uniqueValues.unshift(1);

  if (currentHand.category < HAND_RANKS.STRAIGHT) {
    let maxConsecutive = 1, currentRun = 1;
    for (let i = 1; i < uniqueValues.length; i++) {
      if (uniqueValues[i] - uniqueValues[i - 1] === 1) {
        currentRun++;
        maxConsecutive = Math.max(maxConsecutive, currentRun);
      } else if (uniqueValues[i] - uniqueValues[i - 1] > 1) {
        currentRun = 1;
      }
    }

    if (maxConsecutive >= 4) {
      let isOpenEnded = false;
      for (let i = 0; i <= uniqueValues.length - 4; i++) {
        if (uniqueValues[i + 1] - uniqueValues[i] === 1 &&
            uniqueValues[i + 2] - uniqueValues[i + 1] === 1 &&
            uniqueValues[i + 3] - uniqueValues[i + 2] === 1) {
          if (uniqueValues[i] > 1 && uniqueValues[i + 3] < 14) isOpenEnded = true;
        }
      }
      if (isOpenEnded) draws.push({ draw: 'Open-Ended Straight Draw', outs: 8 });
    }

    if (maxConsecutive < 4) {
      for (let target = 2; target <= 14; target++) {
        const withTarget = [...uniqueValues, target].filter((v, i, arr) => arr.indexOf(v) === i).sort((a, b) => a - b);
        let run = 1, maxRun = 1;
        for (let i = 1; i < withTarget.length; i++) {
          if (withTarget[i] - withTarget[i - 1] === 1) { run++; maxRun = Math.max(maxRun, run); }
          else run = 1;
        }
        if (maxRun >= 5 && !uniqueValues.includes(target)) {
          draws.push({ draw: 'Gutshot Straight Draw', outs: 4 });
          break;
        }
      }
    }
  }

  if (currentHand.category === HAND_RANKS.ONE_PAIR) {
    draws.push({ draw: 'Set (Three of a Kind)', outs: 2 });
  }

  if (currentHand.category === HAND_RANKS.HIGH_CARD && communityCards.length >= 3) {
    const boardMax = Math.max(...communityCards.map((c) => RANK_VALUES[c.rank]));
    const overcards = holeCards.filter((c) => RANK_VALUES[c.rank] > boardMax);
    if (overcards.length > 0) {
      draws.push({ draw: 'Overcard Outs', outs: overcards.length * 3 });
    }
  }

  return draws;
}
