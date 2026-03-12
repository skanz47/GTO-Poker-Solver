import useGameStore from '../../stores/gameStore';
import { getUsedCards, displayRank, suitSymbol, isRedSuit } from '../../utils/cardUtils';
import CardSelector from './CardSelector';

function CardChip({ card }) {
  if (!card) return null;
  const red = isRedSuit(card.suit);
  return (
    <span
      className="inline-flex items-center px-1.5 py-0.5 rounded bg-white/10 text-xs font-bold leading-none"
      style={{ color: red ? '#dc2626' : '#e5e7eb', fontFamily: "'JetBrains Mono', monospace" }}
    >
      {displayRank(card.rank)}{suitSymbol(card.suit)}
    </span>
  );
}

export default function HoleCards() {
  const holeCards = useGameStore((s) => s.holeCards);
  const communityCards = useGameStore((s) => s.communityCards);
  const setHoleCard = useGameStore((s) => s.setHoleCard);

  const usedCards = getUsedCards(holeCards, communityCards);

  return (
    <div
      className="rounded-xl border border-gray-800 px-3 py-2.5"
      style={{ backgroundColor: '#0B0E11', fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#10B981' }}>
          Hand
        </h3>
        <div className="flex items-center gap-1">
          <CardChip card={holeCards[0]} />
          <CardChip card={holeCards[1]} />
        </div>
      </div>

      {/* Selectors in a single row */}
      <div className="flex items-center gap-1.5">
        <CardSelector
          value={holeCards[0]}
          onChange={(card) => setHoleCard(0, card)}
          usedCards={usedCards}
        />
        <CardSelector
          value={holeCards[1]}
          onChange={(card) => setHoleCard(1, card)}
          usedCards={usedCards}
        />
      </div>
    </div>
  );
}
