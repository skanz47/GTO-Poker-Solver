/**
 * Calculate pot odds as a ratio and percentage.
 * potOdds = betToCall / (potSize + betToCall)
 */
export function calculatePotOdds(potSize, betToCall) {
  if (betToCall <= 0) return { ratio: Infinity, percentage: 0 };

  const totalPot = potSize + betToCall;
  const percentage = betToCall / totalPot;
  const ratio = potSize / betToCall;

  return {
    ratio,       // e.g., 3.0 means 3:1
    percentage,  // e.g., 0.25 means you need 25% equity
  };
}

/**
 * Calculate Expected Value of a call.
 * EV = (equity * totalPot) - ((1 - equity) * betToCall)
 */
export function calculateEV(equity, potSize, betToCall) {
  if (betToCall <= 0) {
    // Checked to us — EV of checking is 0, EV of betting is more complex
    return { ev: 0, isPositive: true, isMarginal: true };
  }

  const totalPot = potSize + betToCall;
  const ev = (equity * totalPot) - ((1 - equity) * betToCall);

  return {
    ev,
    isPositive: ev > 0,
    isMarginal: Math.abs(ev) < betToCall * 0.05,
  };
}

/**
 * Calculate implied odds — factor in expected future bets when you hit.
 */
export function calculateImpliedOdds(potSize, betToCall, stackRemaining, outs, cardsTocome) {
  if (outs <= 0 || cardsTocome <= 0) return { impliedOddsRatio: 0 };

  // Probability of hitting the draw
  const remainingCards = 52 - 2 - (5 - cardsTocome); // approximate
  const hitProbability = 1 - Math.pow((remainingCards - outs) / remainingCards, cardsTocome);

  // How much more you'd need to win to make the call profitable
  const requiredWinnings = betToCall / hitProbability;
  const impliedOddsNeeded = requiredWinnings - potSize - betToCall;

  return {
    hitProbability,
    requiredWinnings,
    impliedOddsNeeded,
    impliedOddsRatio: impliedOddsNeeded > 0 ? impliedOddsNeeded / stackRemaining : 0,
    isImpliedOddsGood: impliedOddsNeeded < stackRemaining * 0.3,
  };
}
