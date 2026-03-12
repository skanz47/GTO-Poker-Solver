import { useState, useMemo, useEffect } from 'react';

const RANKS = [
  { display: 'A', value: 'A' },
  { display: 'K', value: 'K' },
  { display: 'Q', value: 'Q' },
  { display: 'J', value: 'J' },
  { display: '10', value: 'T' },
  { display: '9', value: '9' },
  { display: '8', value: '8' },
  { display: '7', value: '7' },
  { display: '6', value: '6' },
  { display: '5', value: '5' },
  { display: '4', value: '4' },
  { display: '3', value: '3' },
  { display: '2', value: '2' },
];

const SUITS = [
  { display: '\u2660 Spades', value: 's' },
  { display: '\u2665 Hearts', value: 'h' },
  { display: '\u2666 Diamonds', value: 'd' },
  { display: '\u2663 Clubs', value: 'c' },
];

export default function CardSelector({ value, onChange, usedCards = [], label }) {
  // Local state for partial selections (rank or suit chosen but not both yet)
  const [localRank, setLocalRank] = useState(value?.rank || '');
  const [localSuit, setLocalSuit] = useState(value?.suit || '');

  // Sync local state when parent value changes (e.g., clear/new hand)
  useEffect(() => {
    setLocalRank(value?.rank || '');
    setLocalSuit(value?.suit || '');
  }, [value]);

  const disabledCombinations = useMemo(() => {
    const set = new Set();
    for (const card of usedCards) {
      if (card) {
        set.add(`${card.rank}-${card.suit}`);
      }
    }
    return set;
  }, [usedCards]);

  const isOptionDisabled = (rank, suit) => {
    if (!rank || !suit) return false;
    if (value && value.rank === rank && value.suit === suit) return false;
    return disabledCombinations.has(`${rank}-${suit}`);
  };

  const isRankFullyUsed = (rank) => {
    if (!rank) return false;
    return SUITS.every((s) => isOptionDisabled(rank, s.value));
  };

  const isSuitComboUsed = (suit) => {
    if (!localRank || !suit) return false;
    return isOptionDisabled(localRank, suit);
  };

  const handleRankChange = (e) => {
    const newRank = e.target.value;
    if (!newRank) {
      setLocalRank('');
      onChange(null);
      return;
    }
    setLocalRank(newRank);
    if (localSuit) {
      if (!isOptionDisabled(newRank, localSuit)) {
        onChange({ rank: newRank, suit: localSuit });
      } else {
        const available = SUITS.find((s) => !isOptionDisabled(newRank, s.value));
        if (available) {
          setLocalSuit(available.value);
          onChange({ rank: newRank, suit: available.value });
        }
      }
    }
  };

  const handleSuitChange = (e) => {
    const newSuit = e.target.value;
    if (!newSuit) {
      setLocalSuit('');
      onChange(null);
      return;
    }
    setLocalSuit(newSuit);
    if (localRank) {
      onChange({ rank: localRank, suit: newSuit });
    }
  };

  const handleClear = () => {
    setLocalRank('');
    setLocalSuit('');
    onChange(null);
  };

  return (
    <div className="flex items-center gap-1">
      {label && (
        <label
          className="text-[10px] font-medium text-gray-500 uppercase tracking-wider mr-0.5"
          style={{ fontFamily: "'DM Sans', sans-serif" }}
        >
          {label}
        </label>
      )}
      <select
        value={localRank}
        onChange={handleRankChange}
        className="bg-gray-800 border border-gray-700 text-gray-200 text-xs rounded px-1.5 py-1 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 appearance-none cursor-pointer min-w-[46px]"
        style={{ fontFamily: "'JetBrains Mono', monospace" }}
      >
        <option value="">--</option>
        {RANKS.map((r) => (
          <option key={r.value} value={r.value} disabled={isRankFullyUsed(r.value)}>
            {r.display}
          </option>
        ))}
      </select>
      <select
        value={localSuit}
        onChange={handleSuitChange}
        className="bg-gray-800 border border-gray-700 text-gray-200 text-xs rounded px-1.5 py-1 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 appearance-none cursor-pointer min-w-[80px]"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        <option value="">--</option>
        {SUITS.map((s) => (
          <option key={s.value} value={s.value} disabled={isSuitComboUsed(s.value)}>
            {s.display}
          </option>
        ))}
      </select>
      {value && (
        <button
          onClick={handleClear}
          type="button"
          className="text-gray-600 hover:text-red-400 transition-colors text-xs cursor-pointer leading-none px-0.5"
          title="Clear card"
        >
          &times;
        </button>
      )}
    </div>
  );
}
