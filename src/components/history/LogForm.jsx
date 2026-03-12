import { useState, useEffect } from 'react';
import useGameStore from '../../stores/gameStore';
import useHistoryStore from '../../stores/historyStore';

const RESULT_OPTIONS = [
  { value: 'won', label: 'Won', color: 'text-emerald-400 border-emerald-500 bg-emerald-500/10' },
  { value: 'lost', label: 'Lost', color: 'text-red-400 border-red-500 bg-red-500/10' },
  { value: 'split', label: 'Split', color: 'text-amber-400 border-amber-500 bg-amber-500/10' },
];

export default function LogForm({ isOpen, onClose }) {
  const holeCards = useGameStore((s) => s.holeCards);
  const communityCards = useGameStore((s) => s.communityCards);
  const equity = useGameStore((s) => s.equity);
  const gtoRecommendation = useGameStore((s) => s.gtoRecommendation);
  const position = useGameStore((s) => s.position);
  const potSize = useGameStore((s) => s.potSize);
  const newHand = useGameStore((s) => s.newHand);
  const addHand = useHistoryStore((s) => s.addHand);

  const [result, setResult] = useState('won');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [followedGTO, setFollowedGTO] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setResult('won');
      setAmount('');
      setNotes('');
      setFollowedGTO(true);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  function handleSubmit(e) {
    e.preventDefault();

    const amountNum = Number(amount) || 0;
    const signedAmount = result === 'lost' ? -Math.abs(amountNum) : Math.abs(amountNum);

    addHand({
      holeCards: holeCards.filter(Boolean),
      communityCards: communityCards.filter(Boolean),
      result,
      amountWonLost: signedAmount,
      notes,
      followedGTO,
      equity: equity ? { ...equity } : null,
      gtoAction: gtoRecommendation?.action?.type || null,
      ev: gtoRecommendation?.ev || 0,
      potSize,
      position,
    });

    newHand();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm cursor-pointer" onClick={onClose} />

      <div className="relative w-full max-w-md mx-4 bg-[#13171C] border border-white/10 rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between px-6 pt-6 pb-2">
          <h2 className="text-lg font-bold text-white">Log Hand Result</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-300 transition-colors cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-5">
          {/* Result */}
          <div className="space-y-1.5">
            <span className="text-sm text-gray-400">Result</span>
            <div className="flex gap-3">
              {RESULT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setResult(opt.value)}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg border transition-all cursor-pointer
                    ${result === opt.value
                      ? opt.color
                      : 'text-gray-500 border-white/10 bg-white/5 hover:border-white/20'
                    }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Amount */}
          <label className="block space-y-1.5">
            <span className="text-sm text-gray-400">
              Amount {result === 'lost' ? 'Lost' : 'Won'} ($)
            </span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full px-3 py-2 text-white bg-white/5 border border-white/10 rounded-lg
                         focus:outline-none focus:border-emerald-500/50 transition-colors"
            />
          </label>

          {/* GTO Compliance */}
          <div className="space-y-1.5">
            <span className="text-sm text-gray-400">Did you follow GTO?</span>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setFollowedGTO(true)}
                className={`flex-1 py-2 text-sm font-medium rounded-lg border transition-all cursor-pointer
                  ${followedGTO
                    ? 'text-emerald-400 border-emerald-500 bg-emerald-500/10'
                    : 'text-gray-500 border-white/10 bg-white/5 hover:border-white/20'
                  }`}
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setFollowedGTO(false)}
                className={`flex-1 py-2 text-sm font-medium rounded-lg border transition-all cursor-pointer
                  ${!followedGTO
                    ? 'text-red-400 border-red-500 bg-red-500/10'
                    : 'text-gray-500 border-white/10 bg-white/5 hover:border-white/20'
                  }`}
              >
                No
              </button>
            </div>
          </div>

          {/* Notes */}
          <label className="block space-y-1.5">
            <span className="text-sm text-gray-400">Notes</span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Optional notes about this hand..."
              className="w-full px-3 py-2 text-white bg-white/5 border border-white/10 rounded-lg
                         focus:outline-none focus:border-emerald-500/50 transition-colors resize-none"
            />
          </label>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-2.5 text-sm font-semibold text-white bg-emerald-600 rounded-lg
                       hover:bg-emerald-500 transition-colors cursor-pointer"
          >
            Log Hand & New Deal
          </button>
        </form>
      </div>
    </div>
  );
}
