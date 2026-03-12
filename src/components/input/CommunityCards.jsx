import useGameStore from '../../stores/gameStore';
import { getUsedCards, displayRank, suitSymbol, isRedSuit } from '../../utils/cardUtils';
import CardSelector from './CardSelector';

/** Compact inline card chip showing selected card like "A♠" */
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

export default function CommunityCards() {
  const holeCards = useGameStore((s) => s.holeCards);
  const communityCards = useGameStore((s) => s.communityCards);
  const setFlopCard = useGameStore((s) => s.setFlopCard);
  const setTurnCard = useGameStore((s) => s.setTurnCard);
  const setRiverCard = useGameStore((s) => s.setRiverCard);
  const clearFlop = useGameStore((s) => s.clearFlop);
  const clearTurn = useGameStore((s) => s.clearTurn);
  const clearRiver = useGameStore((s) => s.clearRiver);
  const newHand = useGameStore((s) => s.newHand);

  const usedCards = getUsedCards(holeCards, communityCards);
  const bothHoleCardsSet = holeCards[0] !== null && holeCards[1] !== null;

  const flopCards = [communityCards[0] || null, communityCards[1] || null, communityCards[2] || null];
  const allFlopSet = flopCards.every(Boolean);
  const turnCard = communityCards[3] || null;
  const turnSet = turnCard !== null;
  const riverCard = communityCards[4] || null;

  const showFlop = bothHoleCardsSet;
  const showTurn = allFlopSet;
  const showRiver = turnSet;

  return (
    <div
      className="rounded-xl border border-gray-800 px-3 py-2.5"
      style={{ backgroundColor: '#0B0E11', fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#10B981' }}>
            Board
          </h3>
          {/* Inline card summary */}
          <div className="flex items-center gap-1">
            {flopCards.map((c, i) => <CardChip key={`f${i}`} card={c} />)}
            {allFlopSet && <span className="text-gray-600 mx-0.5">|</span>}
            <CardChip card={turnCard} />
            {turnSet && <span className="text-gray-600 mx-0.5">|</span>}
            <CardChip card={riverCard} />
          </div>
        </div>
        <button
          onClick={newHand}
          type="button"
          className="text-[10px] px-2 py-0.5 rounded border border-red-500/30 text-red-400/80 hover:bg-red-500/10 hover:text-red-400 cursor-pointer transition-colors"
        >
          Reset
        </button>
      </div>

      {!showFlop && (
        <p className="text-[11px] text-gray-600 italic py-0.5">
          Select both hole cards to reveal the flop.
        </p>
      )}

      {showFlop && (
        <div className="space-y-1 fade-in">
          {/* Flop row */}
          <StreetRow
            label="Flop"
            color="#F59E0B"
            selectors={flopCards.map((c, i) => (
              <CardSelector key={i} value={c} onChange={(card) => setFlopCard(i, card)} usedCards={usedCards} />
            ))}
            onClear={allFlopSet ? clearFlop : null}
          />

          {/* Turn row */}
          {showTurn && (
            <StreetRow
              label="Turn"
              color="#3B82F6"
              selectors={[
                <CardSelector key="t" value={turnCard} onChange={(c) => setTurnCard(c)} usedCards={usedCards} />,
              ]}
              onClear={clearTurn}
            />
          )}

          {/* River row */}
          {showRiver && (
            <StreetRow
              label="River"
              color="#8B5CF6"
              selectors={[
                <CardSelector key="r" value={riverCard} onChange={(c) => setRiverCard(c)} usedCards={usedCards} />,
              ]}
              onClear={clearRiver}
            />
          )}
        </div>
      )}
    </div>
  );
}

/** Uniform street row: label | selectors | clear */
function StreetRow({ label, color, selectors, onClear }) {
  return (
    <div className="flex items-center gap-2 py-0.5 fade-in">
      <span
        className="text-[10px] font-semibold uppercase tracking-wider w-8 shrink-0"
        style={{ color }}
      >
        {label}
      </span>
      <div className="flex items-center gap-1.5 flex-1">
        {selectors}
      </div>
      {onClear && (
        <button
          onClick={onClear}
          type="button"
          className="text-[10px] px-1.5 py-0.5 rounded text-gray-600 hover:text-gray-300 cursor-pointer transition-colors"
        >
          ×
        </button>
      )}
    </div>
  );
}
