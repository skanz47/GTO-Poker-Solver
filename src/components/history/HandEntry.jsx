import { useState } from 'react';
import { formatSignedCurrency } from '../../utils/format';
import { cardDisplay } from '../../utils/cardUtils';

const RESULT_STYLES = {
  won:   { border: 'border-l-emerald-500', label: 'Won',   color: 'text-emerald-400' },
  lost:  { border: 'border-l-red-500',     label: 'Lost',  color: 'text-red-400' },
  split: { border: 'border-l-amber-500',   label: 'Split', color: 'text-amber-400' },
};

export default function HandEntry({ hand }) {
  const [expanded, setExpanded] = useState(false);

  const rs = RESULT_STYLES[hand.result] || RESULT_STYLES.lost;

  const holeCardsText = (hand.holeCards || [])
    .filter(Boolean)
    .map((c) => cardDisplay(c))
    .join(' ');

  const communityText = (hand.communityCards || [])
    .filter(Boolean)
    .map((c) => cardDisplay(c))
    .join(' ');

  return (
    <div
      className={`border-l-4 ${rs.border} bg-white/[0.03] rounded-r-lg cursor-pointer
                  hover:bg-white/[0.05] transition-colors`}
      onClick={() => setExpanded((prev) => !prev)}
    >
      {/* Summary row */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-4">
          <span className="text-xs text-gray-500 font-mono w-8">#{hand.number}</span>
          <span className="text-sm text-white font-medium tracking-wide">
            {holeCardsText || '--'}
          </span>
          <span className={`text-xs font-semibold ${rs.color}`}>{rs.label}</span>
        </div>

        <div className="flex items-center gap-4">
          <span className={`text-sm font-bold ${rs.color}`}>
            {formatSignedCurrency(hand.amountWonLost)}
          </span>
          <span className="text-base" title={hand.followedGTO ? 'GTO followed' : 'Deviated from GTO'}>
            {hand.followedGTO ? (
              <span className="text-emerald-400">&#10003;</span>
            ) : (
              <span className="text-red-400">&#10007;</span>
            )}
          </span>
          <svg
            className={`w-4 h-4 text-gray-500 transition-transform ${expanded ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="px-4 pb-4 pt-1 border-t border-white/5 space-y-2 text-sm">
          {communityText && (
            <div className="flex gap-2">
              <span className="text-gray-500 w-28">Board:</span>
              <span className="text-gray-300 tracking-wide">{communityText}</span>
            </div>
          )}
          {hand.equity != null && (
            <div className="flex gap-2">
              <span className="text-gray-500 w-28">Equity:</span>
              <span className="text-gray-300">{(hand.equity * 100).toFixed(1)}%</span>
            </div>
          )}
          {hand.recommendation && (
            <div className="flex gap-2">
              <span className="text-gray-500 w-28">Recommended:</span>
              <span className="text-gray-300">{hand.recommendation}</span>
            </div>
          )}
          {hand.actionTaken && (
            <div className="flex gap-2">
              <span className="text-gray-500 w-28">Action Taken:</span>
              <span className="text-gray-300">{hand.actionTaken}</span>
            </div>
          )}
          {hand.notes && (
            <div className="flex gap-2">
              <span className="text-gray-500 w-28">Notes:</span>
              <span className="text-gray-300">{hand.notes}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
