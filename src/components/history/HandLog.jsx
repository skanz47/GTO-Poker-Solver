import useHistoryStore from '../../stores/historyStore';
import SessionStats from './SessionStats';
import HandEntry from './HandEntry';

export default function HandLog() {
  const hands = useHistoryStore((s) => s.hands);
  const exportHistory = useHistoryStore((s) => s.exportHistory);
  const clearHistory = useHistoryStore((s) => s.clearHistory);

  return (
    <div className="flex flex-col h-full">
      {/* Stats section */}
      <div className="px-4 pt-4">
        <SessionStats />
      </div>

      {/* Action bar */}
      {hands.length > 0 && (
        <div className="flex items-center justify-end gap-3 px-4 pt-4">
          <button
            type="button"
            onClick={exportHistory}
            className="px-3 py-1.5 text-xs font-medium text-gray-400 bg-white/5 border border-white/10
                       rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Clear all hand history? This cannot be undone.')) {
                clearHistory();
              }
            }}
            className="px-3 py-1.5 text-xs font-medium text-red-400 bg-red-500/10 border border-red-500/20
                       rounded-lg hover:bg-red-500/20 transition-colors cursor-pointer"
          >
            Clear History
          </button>
        </div>
      )}

      {/* Hand list */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
        {hands.length === 0 ? (
          <div className="flex items-center justify-center h-48">
            <p className="text-gray-600 text-sm">No hands logged yet</p>
          </div>
        ) : (
          hands.map((hand) => <HandEntry key={hand.id} hand={hand} />)
        )}
      </div>
    </div>
  );
}
