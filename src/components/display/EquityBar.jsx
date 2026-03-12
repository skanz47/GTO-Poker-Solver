import { useEffect, useRef, useState } from 'react';

/**
 * Horizontal bar showing win/tie/loss equity segments.
 *
 * @param {object} props
 * @param {number} props.win  - Win probability (0-1)
 * @param {number} props.tie  - Tie probability (0-1)
 * @param {number} props.lose - Loss probability (0-1)
 */
export default function EquityBar({ win = 0, tie = 0, lose = 0 }) {
  const [animated, setAnimated] = useState(false);
  const barRef = useRef(null);

  // Trigger animation on mount / value change
  useEffect(() => {
    setAnimated(false);
    const raf = requestAnimationFrame(() => {
      setAnimated(true);
    });
    return () => cancelAnimationFrame(raf);
  }, [win, tie, lose]);

  const winPct = (win * 100).toFixed(1);
  const tiePct = (tie * 100).toFixed(1);
  const losePct = (lose * 100).toFixed(1);

  // Only show label text if segment is wide enough (>8%)
  const showWinLabel = win > 0.08;
  const showTieLabel = tie > 0.08;
  const showLoseLabel = lose > 0.08;

  return (
    <div className="w-full">
      <div
        ref={barRef}
        className="
          flex w-full h-7 rounded-lg overflow-hidden
          bg-gray-800
          border border-gray-700/50
        "
        role="img"
        aria-label={`Win ${winPct}%, Tie ${tiePct}%, Loss ${losePct}%`}
      >
        {/* Win segment */}
        {win > 0 && (
          <div
            className="
              flex items-center justify-center
              bg-emerald-600
              transition-all duration-700 ease-out
              min-w-0
            "
            style={{ width: animated ? `${winPct}%` : '0%' }}
          >
            {showWinLabel && (
              <span className="text-[11px] font-semibold text-white truncate px-1 font-['JetBrains_Mono',monospace]">
                {winPct}%
              </span>
            )}
          </div>
        )}

        {/* Tie segment */}
        {tie > 0 && (
          <div
            className="
              flex items-center justify-center
              bg-amber-500
              transition-all duration-700 ease-out
              min-w-0
            "
            style={{ width: animated ? `${tiePct}%` : '0%' }}
          >
            {showTieLabel && (
              <span className="text-[11px] font-semibold text-gray-900 truncate px-1 font-['JetBrains_Mono',monospace]">
                {tiePct}%
              </span>
            )}
          </div>
        )}

        {/* Loss segment */}
        {lose > 0 && (
          <div
            className="
              flex items-center justify-center
              bg-red-500
              transition-all duration-700 ease-out
              min-w-0
            "
            style={{ width: animated ? `${losePct}%` : '0%' }}
          >
            {showLoseLabel && (
              <span className="text-[11px] font-semibold text-white truncate px-1 font-['JetBrains_Mono',monospace]">
                {losePct}%
              </span>
            )}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex gap-4 mt-1.5 text-[10px] text-gray-400 font-['DM_Sans',sans-serif]">
        <span className="flex items-center gap-1">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-600" />
          Win
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-2 h-2 rounded-full bg-amber-500" />
          Tie
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-2 h-2 rounded-full bg-red-500" />
          Loss
        </span>
      </div>
    </div>
  );
}
