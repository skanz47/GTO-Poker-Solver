import { create } from 'zustand';

const STORAGE_KEY = 'poker-solver-history';

function loadHistory() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveHistory(hands) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(hands));
  } catch (e) {
    console.warn('Failed to save hand history:', e);
  }
}

const useHistoryStore = create((set, get) => ({
  hands: loadHistory(),
  handCounter: loadHistory().length,

  addHand: (handData) => set((state) => {
    const newHand = {
      id: Date.now(),
      number: state.handCounter + 1,
      timestamp: new Date().toISOString(),
      ...handData,
    };
    const hands = [newHand, ...state.hands];
    saveHistory(hands);
    return { hands, handCounter: state.handCounter + 1 };
  }),

  updateHand: (id, updates) => set((state) => {
    const hands = state.hands.map((h) => (h.id === id ? { ...h, ...updates } : h));
    saveHistory(hands);
    return { hands };
  }),

  removeHand: (id) => set((state) => {
    const hands = state.hands.filter((h) => h.id !== id);
    saveHistory(hands);
    return { hands };
  }),

  clearHistory: () => {
    localStorage.removeItem(STORAGE_KEY);
    set({ hands: [], handCounter: 0 });
  },

  exportHistory: () => {
    const { hands } = get();
    const blob = new Blob([JSON.stringify(hands, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `poker-session-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  // Computed stats
  getStats: () => {
    const { hands } = get();
    if (hands.length === 0) {
      return {
        handsPlayed: 0,
        totalPL: 0,
        gtoCompliance: 0,
        avgEV: 0,
        biggestWin: 0,
        biggestLoss: 0,
      };
    }

    const amounts = hands.map((h) => h.amountWonLost || 0);
    const gtoFollowed = hands.filter((h) => h.followedGTO);
    const evValues = hands.filter((h) => h.ev != null).map((h) => h.ev);

    return {
      handsPlayed: hands.length,
      totalPL: amounts.reduce((a, b) => a + b, 0),
      gtoCompliance: hands.length > 0 ? gtoFollowed.length / hands.length : 0,
      avgEV: evValues.length > 0 ? evValues.reduce((a, b) => a + b, 0) / evValues.length : 0,
      biggestWin: Math.max(0, ...amounts),
      biggestLoss: Math.min(0, ...amounts),
      plHistory: hands.slice().reverse().reduce((acc, h) => {
        const running = (acc.length > 0 ? acc[acc.length - 1].total : 0) + (h.amountWonLost || 0);
        acc.push({ hand: acc.length + 1, total: running });
        return acc;
      }, []),
    };
  },
}));

export default useHistoryStore;
