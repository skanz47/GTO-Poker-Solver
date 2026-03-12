import { evaluate7Fast, cardToInt } from './handEvaluator';

/**
 * High-performance Monte Carlo equity calculator.
 * Uses integer card encoding (0-51) and partial Fisher-Yates shuffle.
 * Avoids object allocation in the hot loop.
 */
export function calculateEquity(holeCards, communityCards, numOpponents, numSimulations) {
  // Convert card objects to integers once
  const hero0 = cardToInt(holeCards[0]);
  const hero1 = cardToInt(holeCards[1]);
  const community = communityCards.map(cardToInt);

  // Build remaining deck as integer array
  const known = new Set([hero0, hero1, ...community]);
  const remaining = [];
  for (let i = 0; i < 52; i++) {
    if (!known.has(i)) remaining.push(i);
  }

  const remComm = 5 - community.length;
  const cardsNeeded = remComm + numOpponents * 2;
  const deckLen = remaining.length;

  // Pre-allocate hand arrays (reused every sim)
  const heroHand = new Array(7);
  const oppHand = new Array(7);

  // Pre-fill known community cards into hand arrays
  heroHand[0] = hero0;
  heroHand[1] = hero1;
  for (let i = 0; i < community.length; i++) {
    heroHand[i + 2] = community[i];
  }

  let wins = 0;
  let ties = 0;

  for (let sim = 0; sim < numSimulations; sim++) {
    // Partial Fisher-Yates: only shuffle positions we need
    for (let i = 0; i < cardsNeeded; i++) {
      const j = i + ((Math.random() * (deckLen - i)) | 0);
      const tmp = remaining[i];
      remaining[i] = remaining[j];
      remaining[j] = tmp;
    }

    // Fill in remaining community cards for hero
    for (let i = 0; i < remComm; i++) {
      heroHand[community.length + 2 + i] = remaining[i];
    }

    const heroRank = evaluate7Fast(heroHand);

    // Evaluate each opponent
    let bestOppRank = -1;
    let dealIdx = remComm;

    for (let opp = 0; opp < numOpponents; opp++) {
      oppHand[0] = remaining[dealIdx];
      oppHand[1] = remaining[dealIdx + 1];
      dealIdx += 2;
      // Same board as hero
      for (let i = 0; i < community.length; i++) {
        oppHand[i + 2] = community[i];
      }
      for (let i = 0; i < remComm; i++) {
        oppHand[community.length + 2 + i] = remaining[i];
      }

      const oppRank = evaluate7Fast(oppHand);
      if (oppRank > bestOppRank) bestOppRank = oppRank;
    }

    if (heroRank > bestOppRank) wins++;
    else if (heroRank === bestOppRank) ties++;
  }

  return {
    win: wins / numSimulations,
    tie: ties / numSimulations,
    lose: 1 - wins / numSimulations - ties / numSimulations,
  };
}

/**
 * Exact river equity (all 5 community cards known).
 * Enumerates all possible opponent 2-card hands for 1 opponent.
 */
export function calculateExactEquity(holeCards, communityCards, numOpponents) {
  if (numOpponents > 1) {
    return calculateEquity(holeCards, communityCards, numOpponents, 10000);
  }

  const hero0 = cardToInt(holeCards[0]);
  const hero1 = cardToInt(holeCards[1]);
  const community = communityCards.map(cardToInt);

  const known = new Set([hero0, hero1, ...community]);
  const remaining = [];
  for (let i = 0; i < 52; i++) {
    if (!known.has(i)) remaining.push(i);
  }

  // Build hero hand once
  const heroHand = [hero0, hero1, ...community];
  const heroRank = evaluate7Fast(heroHand);

  const oppHand = new Array(7);
  for (let i = 0; i < 5; i++) oppHand[i + 2] = community[i];

  let wins = 0, ties = 0, total = 0;
  const len = remaining.length;

  for (let i = 0; i < len; i++) {
    oppHand[0] = remaining[i];
    for (let j = i + 1; j < len; j++) {
      oppHand[1] = remaining[j];
      const oppRank = evaluate7Fast(oppHand);

      if (heroRank > oppRank) wins++;
      else if (heroRank === oppRank) ties++;
      total++;
    }
  }

  return {
    win: wins / total,
    tie: ties / total,
    lose: 1 - wins / total - ties / total,
  };
}
