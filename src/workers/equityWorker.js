import { evaluate7Fast, cardToInt } from '../engine/handEvaluator';
import { evaluateHand, analyzeOuts } from '../engine/handEvaluator';
import { SIM_COUNTS } from '../engine/constants';

/**
 * Web Worker for Monte Carlo equity simulation.
 * Uses inline progressive results — single simulation loop
 * with a progress checkpoint partway through.
 */
self.onmessage = function (event) {
  const { holeCards, communityCards, numOpponents, requestId } = event.data;
  const street = getStreet(communityCards.length);

  let result;

  if (street === 'river') {
    result = calcExact(holeCards, communityCards, numOpponents);
  } else {
    const numSims = SIM_COUNTS[street] || 15000;
    result = calcMonteCarlo(holeCards, communityCards, numOpponents, numSims, requestId);
  }

  // Evaluate current hand for display (only once, outside hot loop)
  const allCards = [...holeCards, ...communityCards];
  let handInfo = null;
  let outs = [];

  if (allCards.length >= 5) {
    handInfo = evaluateHand(allCards);
  }

  if (communityCards.length >= 3 && communityCards.length < 5) {
    outs = analyzeOuts(holeCards, communityCards);
  }

  self.postMessage({
    type: 'final',
    requestId,
    result,
    handInfo: handInfo ? { category: handInfo.category, description: handInfo.description } : null,
    outs,
    street,
  });
};

/**
 * Monte Carlo with inline progressive result at ~25% completion.
 */
function calcMonteCarlo(holeCards, communityCards, numOpponents, numSims, requestId) {
  const hero0 = cardToInt(holeCards[0]);
  const hero1 = cardToInt(holeCards[1]);
  const community = communityCards.map(cardToInt);

  const known = new Set([hero0, hero1, ...community]);
  const remaining = [];
  for (let i = 0; i < 52; i++) {
    if (!known.has(i)) remaining.push(i);
  }

  const remComm = 5 - community.length;
  const cardsNeeded = remComm + numOpponents * 2;
  const deckLen = remaining.length;
  const progressAt = Math.min(3000, numSims >> 2); // Send preliminary at 25% or 3k, whichever is less

  const heroHand = new Array(7);
  const oppHand = new Array(7);

  heroHand[0] = hero0;
  heroHand[1] = hero1;
  for (let i = 0; i < community.length; i++) {
    heroHand[i + 2] = community[i];
  }

  let wins = 0, ties = 0;

  for (let sim = 0; sim < numSims; sim++) {
    // Partial Fisher-Yates
    for (let i = 0; i < cardsNeeded; i++) {
      const j = i + ((Math.random() * (deckLen - i)) | 0);
      const tmp = remaining[i];
      remaining[i] = remaining[j];
      remaining[j] = tmp;
    }

    for (let i = 0; i < remComm; i++) {
      heroHand[community.length + 2 + i] = remaining[i];
    }

    const heroRank = evaluate7Fast(heroHand);

    let bestOppRank = -1;
    let dealIdx = remComm;

    for (let opp = 0; opp < numOpponents; opp++) {
      oppHand[0] = remaining[dealIdx];
      oppHand[1] = remaining[dealIdx + 1];
      dealIdx += 2;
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

    // Send preliminary result partway through
    if (sim === progressAt) {
      const count = sim + 1;
      self.postMessage({
        type: 'preliminary',
        requestId,
        result: {
          win: wins / count,
          tie: ties / count,
          lose: 1 - wins / count - ties / count,
        },
      });
    }
  }

  return {
    win: wins / numSims,
    tie: ties / numSims,
    lose: 1 - wins / numSims - ties / numSims,
  };
}

/**
 * Exact river equity for 1 opponent.
 */
function calcExact(holeCards, communityCards, numOpponents) {
  if (numOpponents > 1) {
    // Fall back to Monte Carlo for multi-opponent river
    return calcMonteCarlo(holeCards, communityCards, numOpponents, 10000, -1);
  }

  const hero0 = cardToInt(holeCards[0]);
  const hero1 = cardToInt(holeCards[1]);
  const community = communityCards.map(cardToInt);

  const known = new Set([hero0, hero1, ...community]);
  const remaining = [];
  for (let i = 0; i < 52; i++) {
    if (!known.has(i)) remaining.push(i);
  }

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

function getStreet(communityCount) {
  if (communityCount === 0) return 'preflop';
  if (communityCount === 3) return 'flop';
  if (communityCount === 4) return 'turn';
  return 'river';
}
