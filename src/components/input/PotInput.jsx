import { useCallback } from 'react';
import useGameStore from '../../stores/gameStore';

export default function PotInput() {
  const potSize = useGameStore((s) => s.potSize);
  const betToCall = useGameStore((s) => s.betToCall);
  const playersInHand = useGameStore((s) => s.playersInHand);
  const setPotSize = useGameStore((s) => s.setPotSize);
  const setBetToCall = useGameStore((s) => s.setBetToCall);
  const setPlayersInHand = useGameStore((s) => s.setPlayersInHand);

  const handlePotChange = useCallback((e) => {
    const val = parseFloat(e.target.value);
    setPotSize(!isNaN(val) && val >= 0 ? val : 0);
  }, [setPotSize]);

  const handleBetChange = useCallback((e) => {
    const val = parseFloat(e.target.value);
    setBetToCall(!isNaN(val) && val >= 0 ? val : 0);
  }, [setBetToCall]);

  const handlePlayersChange = useCallback((e) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val) && val >= 1 && val <= 10) setPlayersInHand(val);
  }, [setPlayersInHand]);

  const inputCls =
    'w-full bg-gray-800 border border-gray-700 text-gray-200 text-xs rounded py-1 focus:outline-none focus:ring-1 focus:ring-emerald-500';

  return (
    <div
      className="rounded-xl border border-gray-800 px-3 py-2.5"
      style={{ backgroundColor: '#0B0E11', fontFamily: "'DM Sans', sans-serif" }}
    >
      <h3 className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#10B981' }}>
        Pot & Odds
      </h3>

      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <label className="text-[10px] text-gray-500 uppercase tracking-wider w-10 shrink-0">Pot</label>
          <div className="relative flex-1">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500 text-[11px] pointer-events-none" style={{ fontFamily: "'JetBrains Mono', monospace" }}>$</span>
            <input
              type="number" min="0" step="0.01"
              value={potSize || ''}
              onChange={handlePotChange}
              placeholder="0"
              className={`${inputCls} pl-5 pr-2`}
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-[10px] text-gray-500 uppercase tracking-wider w-10 shrink-0">Call</label>
          <div className="relative flex-1">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500 text-[11px] pointer-events-none" style={{ fontFamily: "'JetBrains Mono', monospace" }}>$</span>
            <input
              type="number" min="0" step="0.01"
              value={betToCall || ''}
              onChange={handleBetChange}
              placeholder="0"
              className={`${inputCls} pl-5 pr-2`}
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-[10px] text-gray-500 uppercase tracking-wider w-10 shrink-0">Plrs</label>
          <input
            type="number" min="1" max="10" step="1"
            value={playersInHand}
            onChange={handlePlayersChange}
            className={`${inputCls} px-2 text-center w-16`}
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          />
        </div>
      </div>
    </div>
  );
}
