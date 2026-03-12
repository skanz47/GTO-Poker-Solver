import { calculatePotOdds, calculateEV } from './potOdds';
import { POSITION_CATEGORIES, PREFLOP_TIERS } from './constants';

const PREFLOP_TIERS_INLINE = PREFLOP_TIERS;

/**
 * GTO decision engine.
 * Returns the recommended action with reasoning.
 */
export function getGTORecommendation({
  equity,
  potSize,
  betToCall,
  stackSize,
  position,
  street,
  numOpponents,
  outs = 0,
  bigBlind = 2,
}) {
  const posCategory = POSITION_CATEGORIES[position] || 'middle';
  const positionAdjustment = getPositionAdjustment(posCategory);
  const adjustedEquity = equity + positionAdjustment;

  const potOdds = calculatePotOdds(potSize, betToCall);
  const { ev, isPositive, isMarginal } = calculateEV(equity, potSize, betToCall);

  let action, confidence, reasoning;

  if (betToCall === 0) {
    // Checked to us
    if (adjustedEquity > 0.65) {
      const betSize = getBetSize(potSize, street, stackSize);
      action = { type: 'RAISE', amount: betSize };
      confidence = 'Strong value bet';
      reasoning = `With ${(equity * 100).toFixed(1)}% equity and no bet to call, you have a strong hand worth betting for value. A bet of $${betSize.toFixed(2)} (${((betSize / potSize) * 100).toFixed(0)}% pot) extracts maximum value.`;
    } else if (adjustedEquity > 0.45) {
      const betSize = getBetSize(potSize, street, stackSize, 0.33);
      action = { type: 'BET', amount: betSize };
      confidence = 'Thin value bet / protection';
      reasoning = `With ${(equity * 100).toFixed(1)}% equity, you have a decent hand worth a small bet for thin value and protection against draws. Betting $${betSize.toFixed(2)} (33% pot).`;
    } else {
      action = { type: 'CHECK' };
      confidence = 'Check — not strong enough to bet';
      reasoning = `With ${(equity * 100).toFixed(1)}% equity, your hand is not strong enough to bet for value. Checking keeps the pot small and avoids getting raised off your hand.`;
    }
  } else {
    // Facing a bet
    const requiredEquity = potOdds.percentage;

    if (adjustedEquity > requiredEquity + 0.20) {
      // Strong raise
      const raiseSize = getRaiseSize(betToCall, potSize, street, stackSize, bigBlind);
      action = { type: 'RAISE', amount: raiseSize };
      confidence = 'Strong value raise';
      reasoning = `You have ${(equity * 100).toFixed(1)}% equity, well above the ${(requiredEquity * 100).toFixed(1)}% needed to call. Raising to $${raiseSize.toFixed(2)} extracts maximum value from weaker hands. EV: ${ev >= 0 ? '+' : ''}$${ev.toFixed(2)}.`;
    } else if (adjustedEquity > requiredEquity + 0.05) {
      // Profitable call
      action = { type: 'CALL', amount: betToCall };
      confidence = isPositive ? 'Profitable call' : 'Marginal call';
      reasoning = `You have ${(equity * 100).toFixed(1)}% equity and need ${(requiredEquity * 100).toFixed(1)}% to call (pot odds ${potOdds.ratio.toFixed(1)}:1). This is a ${isPositive ? '+' : ''}EV call of $${ev.toFixed(2)}.`;
    } else if (adjustedEquity > requiredEquity && outs > 6) {
      // Drawing hand with implied odds
      action = { type: 'CALL', amount: betToCall };
      confidence = 'Call with drawing hand';
      reasoning = `You have ${(equity * 100).toFixed(1)}% equity with ${outs} outs to improve. While marginal on direct pot odds, your implied odds make this a profitable call. If you hit your draw, you can win a much larger pot.`;
    } else {
      // Fold
      action = { type: 'FOLD' };
      confidence = 'Fold — insufficient equity';
      reasoning = `You have ${(equity * 100).toFixed(1)}% equity but need ${(requiredEquity * 100).toFixed(1)}% to call profitably (pot odds ${potOdds.ratio.toFixed(1)}:1). This call is -EV ($${ev.toFixed(2)}). Folding saves you $${betToCall.toFixed(2)}.`;
    }
  }

  return {
    action,
    confidence,
    reasoning,
    ev,
    potOdds,
    adjustedEquity,
    positionAdjustment,
  };
}

/** Position equity adjustment: early positions need more equity */
function getPositionAdjustment(posCategory) {
  switch (posCategory) {
    case 'early': return -0.05;
    case 'middle': return 0;
    case 'late': return 0.05;
    case 'blinds': return 0.02; // already invested, slight bonus
    default: return 0;
  }
}

/** Calculate bet size based on street and pot */
function getBetSize(potSize, street, stackSize, scaleFactor = null) {
  let fraction;
  if (scaleFactor) {
    fraction = scaleFactor;
  } else {
    switch (street) {
      case 'flop': fraction = 0.5; break;    // 50% pot on flop
      case 'turn': fraction = 0.66; break;   // 66% pot on turn
      case 'river': fraction = 0.75; break;  // 75% pot on river
      default: fraction = 0.5; break;
    }
  }

  const bet = potSize * fraction;
  return Math.min(bet, stackSize);
}

/** Calculate raise size */
function getRaiseSize(betToCall, potSize, street, stackSize, bigBlind) {
  let raiseAmount;

  if (street === 'preflop') {
    if (betToCall <= bigBlind) {
      // Opening raise: 2.5-3x BB
      raiseAmount = bigBlind * 2.75;
    } else {
      // 3-bet: 3x the open raise
      raiseAmount = betToCall * 3;
    }
  } else {
    // Post-flop: 2.5-3x the bet
    raiseAmount = betToCall * 2.75;
  }

  // Cap at stack size
  return Math.min(raiseAmount, stackSize);
}

/**
 * Get pre-flop hand tier from hole cards.
 */
export function getPreflopTier(card1, card2) {
  const r1 = card1.rank;
  const r2 = card2.rank;
  const suited = card1.suit === card2.suit;

  // Normalize: higher rank first
  const ranks = [r1, r2].sort((a, b) => {
    const order = '23456789TJQKA';
    return order.indexOf(b) - order.indexOf(a);
  });

  const handStr = ranks[0] === ranks[1]
    ? ranks[0] + ranks[1]
    : ranks[0] + ranks[1] + (suited ? 's' : 'o');

  if (PREFLOP_TIERS_INLINE.premium.includes(handStr)) return 'premium';
  if (PREFLOP_TIERS.strong.includes(handStr)) return 'strong';
  if (PREFLOP_TIERS.playable.includes(handStr)) return 'playable';
  if (PREFLOP_TIERS.marginal.includes(handStr)) return 'marginal';
  return 'fold';
}
