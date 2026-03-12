import useGameStore from '../../stores/gameStore';
import CardGraphic from './CardGraphic';

/**
 * Compact visual felt table showing hole cards and community cards.
 */
export default function PokerTable() {
  const holeCards = useGameStore((s) => s.holeCards);
  const communityCards = useGameStore((s) => s.communityCards);

  const hasFlop = communityCards.length >= 3;
  const hasTurn = communityCards.length >= 4;
  const hasRiver = communityCards.length >= 5;

  const flopCards = hasFlop
    ? [communityCards[0], communityCards[1], communityCards[2]]
    : [null, null, null];
  const turnCard = hasTurn ? communityCards[3] : null;
  const riverCard = hasRiver ? communityCards[4] : null;

  return (
    <div className="felt-bg rounded-xl border border-emerald-900/60 px-4 py-3 w-full">
      {/* Hole Cards */}
      <div className="mb-3">
        <span className="text-[10px] font-medium uppercase tracking-widest text-emerald-400/70 mb-1.5 block font-['DM_Sans',sans-serif]">
          Your Hand
        </span>
        <div className="flex gap-1.5">
          {holeCards.map((card, i) => (
            <CardGraphic key={`hole-${i}`} card={card} size="md" />
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="border-t border-emerald-800/40 mb-3" />

      {/* Community Cards */}
      <div>
        <span className="text-[10px] font-medium uppercase tracking-widest text-emerald-400/70 mb-1.5 block font-['DM_Sans',sans-serif]">
          Board
        </span>
        <div className="flex items-end gap-3">
          {/* Flop */}
          <div>
            <span className="text-[9px] uppercase tracking-wider text-gray-500 mb-1 block font-['DM_Sans',sans-serif]">
              Flop
            </span>
            <div className="flex gap-1">
              {flopCards.map((card, i) => (
                <CardGraphic key={`flop-${i}`} card={card} size="md" />
              ))}
            </div>
          </div>

          {/* Turn */}
          <div>
            <span className="text-[9px] uppercase tracking-wider text-gray-500 mb-1 block font-['DM_Sans',sans-serif]">
              Turn
            </span>
            <CardGraphic card={turnCard} size="md" />
          </div>

          {/* River */}
          <div>
            <span className="text-[9px] uppercase tracking-wider text-gray-500 mb-1 block font-['DM_Sans',sans-serif]">
              River
            </span>
            <CardGraphic card={riverCard} size="md" />
          </div>
        </div>
      </div>
    </div>
  );
}
