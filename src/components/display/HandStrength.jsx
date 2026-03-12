import OutsDisplay from './OutsDisplay';

/**
 * Displays the current hand name/category and any drawing outs.
 *
 * @param {object} props
 * @param {object} [props.handInfo]  - { category: number, description: string }
 * @param {Array}  [props.outs]      - Array of { draw: string, outs: number }
 */
export default function HandStrength({ handInfo, outs = [] }) {
  if (!handInfo) return null;

  return (
    <div
      className="
        rounded-xl
        bg-gray-800/60
        border border-gray-700/40
        p-4
      "
    >
      {/* Hand name */}
      <div className="mb-1">
        <span className="text-[10px] uppercase tracking-widest text-gray-500 font-['DM_Sans',sans-serif]">
          Current Hand
        </span>
      </div>
      <p
        className="
          text-lg font-semibold text-white
          font-['DM_Sans',sans-serif]
          leading-tight
        "
      >
        {handInfo.description}
      </p>

      {/* Drawing outs */}
      {outs.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-700/40">
          <OutsDisplay outs={outs} />
        </div>
      )}
    </div>
  );
}
