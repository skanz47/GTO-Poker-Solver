import { create } from 'zustand';
import { POSITIONS_BY_TABLE_SIZE } from '../engine/constants';

const useGameStore = create((set, get) => ({
  // Session setup
  smallBlind: 1,
  bigBlind: 2,
  stackSize: 200,
  numPlayers: 6,
  position: 'BTN',
  gameType: 'NLHE',
  sessionStarted: false,

  // Current hand
  holeCards: [null, null],
  communityCards: [], // 0, 3, 4, or 5 cards

  // Villain action
  villainAction: 'none', // none, fold, check, bet, raise, allin
  betToCall: 0,
  potSize: 0,
  playersInHand: 6,

  // Calculation results
  equity: null, // { win, tie, lose }
  handInfo: null, // { category, description }
  outs: [],
  gtoRecommendation: null,
  isCalculating: false,
  calcRequestId: 0,
  calcTimeMs: 0,
  simCount: 0,

  // Session setup actions
  setupSession: (config) => set({
    ...config,
    sessionStarted: true,
    playersInHand: config.numPlayers || get().numPlayers,
    potSize: (config.smallBlind || get().smallBlind) + (config.bigBlind || get().bigBlind),
  }),

  updateSession: (config) => set(config),

  // Card actions
  setHoleCard: (index, card) => set((state) => {
    const holeCards = [...state.holeCards];
    holeCards[index] = card;
    return { holeCards, calcRequestId: state.calcRequestId + 1 };
  }),

  setCommunityCard: (index, card) => set((state) => {
    const communityCards = [...state.communityCards];
    communityCards[index] = card;
    return { communityCards, calcRequestId: state.calcRequestId + 1 };
  }),

  addFlop: (card1, card2, card3) => set((state) => ({
    communityCards: [card1, card2, card3],
    calcRequestId: state.calcRequestId + 1,
  })),

  setFlopCard: (index, card) => set((state) => {
    // Ensure community cards array is at least length 3
    const communityCards = [...state.communityCards];
    while (communityCards.length < 3) communityCards.push(null);
    communityCards[index] = card;
    return { communityCards, calcRequestId: state.calcRequestId + 1 };
  }),

  setTurnCard: (card) => set((state) => {
    const communityCards = [...state.communityCards];
    while (communityCards.length < 4) communityCards.push(null);
    communityCards[3] = card;
    return { communityCards, calcRequestId: state.calcRequestId + 1 };
  }),

  setRiverCard: (card) => set((state) => {
    const communityCards = [...state.communityCards];
    while (communityCards.length < 5) communityCards.push(null);
    communityCards[4] = card;
    return { communityCards, calcRequestId: state.calcRequestId + 1 };
  }),

  // Clear actions
  clearRiver: () => set((state) => ({
    communityCards: state.communityCards.slice(0, 4),
    equity: null,
    gtoRecommendation: null,
    calcRequestId: state.calcRequestId + 1,
  })),

  clearTurn: () => set((state) => ({
    communityCards: state.communityCards.slice(0, 3),
    equity: null,
    gtoRecommendation: null,
    calcRequestId: state.calcRequestId + 1,
  })),

  clearFlop: () => set({
    communityCards: [],
    equity: null,
    gtoRecommendation: null,
    outs: [],
    handInfo: null,
  }),

  newHand: () => set((state) => {
    // Rotate position: move one seat to the right (dealer moves clockwise)
    const positions = POSITIONS_BY_TABLE_SIZE[state.numPlayers] || [];
    const currentIdx = positions.indexOf(state.position);
    const nextIdx = currentIdx >= 0 ? (currentIdx + 1) % positions.length : 0;
    const nextPosition = positions[nextIdx] || state.position;

    return {
      holeCards: [null, null],
      communityCards: [],
      villainAction: 'none',
      betToCall: 0,
      potSize: state.smallBlind + state.bigBlind,
      playersInHand: state.numPlayers,
      position: nextPosition,
      equity: null,
      handInfo: null,
      outs: [],
      gtoRecommendation: null,
      isCalculating: false,
      calcRequestId: state.calcRequestId + 1,
      calcTimeMs: 0,
    };
  }),

  // Villain action
  setVillainAction: (action, amount = 0) => set((state) => {
    let newPot = state.potSize;
    let newPlayers = state.playersInHand;
    let newBetToCall = state.betToCall;

    switch (action) {
      case 'fold':
        newPlayers = Math.max(1, newPlayers - 1);
        break;
      case 'check':
        newBetToCall = 0;
        break;
      case 'bet':
        newPot += amount;
        newBetToCall = amount;
        break;
      case 'raise':
        newPot += amount;
        newBetToCall = amount;
        break;
      case 'allin':
        newPot += amount;
        newBetToCall = amount;
        break;
      default:
        break;
    }

    return {
      villainAction: action,
      betToCall: newBetToCall,
      potSize: newPot,
      playersInHand: newPlayers,
      calcRequestId: state.calcRequestId + 1,
    };
  }),

  setPotSize: (potSize) => set({ potSize }),
  setBetToCall: (betToCall) => set({ betToCall }),
  setPlayersInHand: (playersInHand) => set({ playersInHand }),

  // Calculation results
  setEquity: (equity) => set({ equity }),
  setHandInfo: (handInfo) => set({ handInfo }),
  setOuts: (outs) => set({ outs }),
  setGTORecommendation: (gtoRecommendation) => set({ gtoRecommendation }),
  setIsCalculating: (isCalculating) => set({ isCalculating }),
  setCalcTimeMs: (calcTimeMs) => set({ calcTimeMs }),
  setSimCount: (simCount) => set({ simCount }),
}));

export default useGameStore;
