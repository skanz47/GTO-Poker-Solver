import useGameStore from '../../stores/gameStore';
import {
  formatCurrency,
  formatSignedCurrency,
  formatPercent,
  formatOdds,
} from '../../utils/format';
import EquityBar from './EquityBar';
import HandStrength from './HandStrength';
import OutsDisplay from './OutsDisplay';

/** Badge color map for GTO recommendation action types */
const ACTION_STYLES = {
  FOLD: {
    bg: 'bg-red-500/15',
    border: 'border-red-500/40',
    text: 'text-red-400',
    glow: 'shadow-red-500/20',
  },
  CALL: {
    bg: 'bg-emerald-500/15',
    border: 'border-emerald-500/40',
    text: 'text-emerald-400',
    glow: 'shadow-emerald-500/20',
  },
  RAISE: {
    bg: 'bg-amber-500/15',
    border: 'border-amber-500/40',
    text: 'text-amber-400',
    glow: 'shadow-amber-500/20',
  },
  CHECK: {
    bg: 'bg-blue-500/15',
    border: 'border-blue-500/40',
    text: 'text-blue-400',
    glow: 'shadow-blue-500/20',
  },
  BET: {
    bg: 'bg-amber-500/15',
    border: 'border-amber-500/40',
    text: 'text-amber-400',
    glow: 'shadow-amber-500/20',
  },
};

/**
 * Main output panel showing equity results, GTO recommendation,
 * EV, pot odds, hand strength, outs, and explanation.
 */
export default function ResultsPanel() {
  const equity = useGameStore((s) => s.equity);
  const handInfo = useGameStore((s) => s.handInfo);
  const outs = useGameStore((s) => s.outs);
  const gtoRecommendation = useGameStore((s) => s.gtoRecommendation);
  const isCalculating = useGameStore((s) => s.isCalculating);

  // Empty state: no equity data yet
  if (!equity && !isCalculating) {
    return (
      <div
        className="
          rounded-2xl
          bg-[#0B0E11]
          border border-gray-800
          p-8
          flex flex-col items-center justify-center
          min-h-[240px]
          text-center
        "
      >
        <div className="text-gray-600 text-4xl mb-3">
          <svg
            className="w-10 h-10 mx-auto opacity-40"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12"
            />
          </svg>
        </div>
        <p className="text-gray-500 text-sm font-['DM_Sans',sans-serif]">
          Select your hole cards to begin
        </p>
      </div>
    );
  }

  const { win = 0, tie = 0, lose = 0 } = equity || {};
  const gto = gtoRecommendation;
  const actionType = gto?.action?.type;
  const actionStyle = ACTION_STYLES[actionType] || ACTION_STYLES.CHECK;

  return (
    <div
      className="
        rounded-2xl
        bg-[#0B0E11]
        border border-gray-800
        p-5
        space-y-5
        fade-in
        relative
      "
    >
      {/* Calculating overlay */}
      {isCalculating && (
        <div
          className="
            absolute inset-0 z-10
            bg-[#0B0E11]/60 backdrop-blur-[2px]
            rounded-2xl
            flex items-center justify-center
          "
        >
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
            <span className="text-sm text-emerald-400/80 font-['DM_Sans',sans-serif]">
              Calculating...
            </span>
          </div>
        </div>
      )}

      {/* Win / Tie / Loss headline numbers */}
      {equity && (
        <div>
          <div className="grid grid-cols-3 gap-3 mb-3">
            {/* Win */}
            <div className="text-center">
              <span className="text-[10px] uppercase tracking-widest text-gray-500 font-['DM_Sans',sans-serif]">
                Win
              </span>
              <p
                className="
                  text-2xl font-bold text-emerald-400
                  font-['JetBrains_Mono',monospace]
                  tabular-nums leading-tight
                "
              >
                {formatPercent(win)}
              </p>
            </div>

            {/* Tie */}
            <div className="text-center">
              <span className="text-[10px] uppercase tracking-widest text-gray-500 font-['DM_Sans',sans-serif]">
                Tie
              </span>
              <p
                className="
                  text-2xl font-bold text-amber-400
                  font-['JetBrains_Mono',monospace]
                  tabular-nums leading-tight
                "
              >
                {formatPercent(tie)}
              </p>
            </div>

            {/* Loss */}
            <div className="text-center">
              <span className="text-[10px] uppercase tracking-widest text-gray-500 font-['DM_Sans',sans-serif]">
                Loss
              </span>
              <p
                className="
                  text-2xl font-bold text-red-400
                  font-['JetBrains_Mono',monospace]
                  tabular-nums leading-tight
                "
              >
                {formatPercent(lose)}
              </p>
            </div>
          </div>

          {/* Equity Bar */}
          <EquityBar win={win} tie={tie} lose={lose} />
        </div>
      )}

      {/* GTO Recommendation */}
      {gto && (
        <div className="space-y-3">
          {/* Action badge */}
          <div className="flex items-center gap-3">
            <span
              className={`
                inline-flex items-center gap-1.5
                px-4 py-1.5
                rounded-lg
                text-sm font-bold uppercase tracking-wider
                border
                shadow-sm
                font-['DM_Sans',sans-serif]
                ${actionStyle.bg}
                ${actionStyle.border}
                ${actionStyle.text}
                ${actionStyle.glow}
              `}
            >
              {actionType}
              {gto.action.amount != null && gto.action.amount > 0 && (
                <span className="font-['JetBrains_Mono',monospace] normal-case text-xs opacity-80">
                  {formatCurrency(gto.action.amount)}
                </span>
              )}
            </span>

            {/* Confidence note */}
            {gto.confidence && (
              <span className="text-xs text-gray-400 font-['DM_Sans',sans-serif]">
                {gto.confidence}
              </span>
            )}
          </div>

          {/* EV + Pot Odds row */}
          <div className="flex items-center gap-5">
            {/* EV */}
            {gto.ev != null && (
              <div>
                <span className="text-[10px] uppercase tracking-widest text-gray-500 font-['DM_Sans',sans-serif] block">
                  Expected Value
                </span>
                <span
                  className={`
                    text-lg font-bold
                    font-['JetBrains_Mono',monospace]
                    tabular-nums
                    ${gto.ev >= 0 ? 'text-emerald-400' : 'text-red-400'}
                  `}
                >
                  {formatSignedCurrency(gto.ev)}
                </span>
              </div>
            )}

            {/* Pot Odds */}
            {gto.potOdds && (
              <div>
                <span className="text-[10px] uppercase tracking-widest text-gray-500 font-['DM_Sans',sans-serif] block">
                  Pot Odds
                </span>
                <span
                  className="
                    text-lg font-bold text-gray-200
                    font-['JetBrains_Mono',monospace]
                    tabular-nums
                  "
                >
                  {formatOdds(gto.potOdds.ratio)}
                </span>
                {gto.potOdds.percentage != null && (
                  <span className="text-xs text-gray-500 ml-1.5 font-['JetBrains_Mono',monospace]">
                    ({formatPercent(gto.potOdds.percentage)})
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Hand Strength + Outs */}
      {handInfo && (
        <HandStrength handInfo={handInfo} outs={outs} />
      )}

      {/* Standalone outs if no handInfo but outs exist */}
      {!handInfo && outs && outs.length > 0 && (
        <div className="rounded-xl bg-gray-800/60 border border-gray-700/40 p-4">
          <OutsDisplay outs={outs} />
        </div>
      )}

      {/* Explanation */}
      {gto?.reasoning && (
        <div
          className="
            rounded-xl
            bg-gray-800/40
            border border-gray-700/30
            p-4
          "
        >
          <span className="text-[10px] uppercase tracking-widest text-gray-500 font-['DM_Sans',sans-serif] block mb-1">
            Analysis
          </span>
          <p className="text-sm text-gray-300 leading-relaxed font-['DM_Sans',sans-serif]">
            {gto.reasoning}
          </p>
        </div>
      )}
    </div>
  );
}
