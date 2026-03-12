/**
 * Compact display of drawing outs.
 *
 * @param {object} props
 * @param {Array}  props.outs - Array of { draw: string, outs: number }
 */
export default function OutsDisplay({ outs = [] }) {
  if (!outs || outs.length === 0) return null;

  const totalOuts = outs.reduce((sum, o) => sum + o.outs, 0);

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-[10px] uppercase tracking-widest text-gray-500 font-['DM_Sans',sans-serif]">
          Drawing Outs
        </span>
        <span
          className="
            text-xs font-bold text-amber-400
            bg-amber-400/10 rounded-full px-2 py-0.5
            font-['JetBrains_Mono',monospace]
          "
        >
          {totalOuts} out{totalOuts !== 1 ? 's' : ''}
        </span>
      </div>

      <ul className="space-y-1">
        {outs.map((item, index) => (
          <li
            key={index}
            className="
              flex items-center justify-between
              text-sm text-gray-300
              font-['DM_Sans',sans-serif]
            "
          >
            <span className="truncate mr-2">{item.draw}</span>
            <span
              className="
                text-xs font-semibold text-emerald-400
                font-['JetBrains_Mono',monospace]
                tabular-nums
                shrink-0
              "
            >
              {item.outs} out{item.outs !== 1 ? 's' : ''}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
