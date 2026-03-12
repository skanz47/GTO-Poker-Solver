import { useState, useCallback } from 'react';
import useGameStore from '../../stores/gameStore';
import { formatCurrency } from '../../utils/format';

const ACTIONS = [
  { value: 'check', label: 'Chk', color: '#10B981' },
  { value: 'bet', label: 'Bet', color: '#F59E0B', hasAmount: true },
  { value: 'raise', label: 'Raise', color: '#F59E0B', hasAmount: true },
  { value: 'allin', label: 'All-in', color: '#EF4444', hasAmount: true },
  { value: 'fold', label: 'Fold', color: '#6B7280' },
];

export default function VillainAction() {
  const villainAction = useGameStore((s) => s.villainAction);
  const potSize = useGameStore((s) => s.potSize);
  const betToCall = useGameStore((s) => s.betToCall);
  const setVillainAction = useGameStore((s) => s.setVillainAction);

  const [selectedAction, setSelectedAction] = useState('');
  const [amount, setAmount] = useState('');

  const activeAction = ACTIONS.find((a) => a.value === selectedAction);
  const needsAmount = activeAction?.hasAmount || false;

  const handleSelect = useCallback((actionValue) => {
    setSelectedAction((prev) => (prev === actionValue ? '' : actionValue));
    setAmount('');
  }, []);

  const handleApply = useCallback(() => {
    if (!selectedAction) return;
    const parsedAmount = needsAmount ? parseFloat(amount) || 0 : 0;
    setVillainAction(selectedAction, parsedAmount);
    setSelectedAction('');
    setAmount('');
  }, [selectedAction, needsAmount, amount, setVillainAction]);

  const canApply = selectedAction && (!needsAmount || (parseFloat(amount) > 0));

  return (
    <div
      className="rounded-xl border border-gray-800 px-3 py-2.5"
      style={{ backgroundColor: '#0B0E11', fontFamily: "'DM Sans', sans-serif" }}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#10B981' }}>
          Villain
        </h3>
        <div className="flex gap-2 text-[10px] text-gray-500">
          <span>
            Pot{' '}
            <span className="text-gray-300" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
              {formatCurrency(potSize)}
            </span>
          </span>
          {betToCall > 0 && (
            <span>
              Call{' '}
              <span style={{ color: '#EF4444', fontFamily: "'JetBrains Mono', monospace" }}>
                {formatCurrency(betToCall)}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-1 mb-1.5">
        {ACTIONS.map((action) => {
          const isSelected = selectedAction === action.value;
          return (
            <button
              key={action.value}
              type="button"
              onClick={() => handleSelect(action.value)}
              className={`
                px-2 py-1 rounded text-[11px] font-medium border transition-all cursor-pointer
                ${isSelected
                  ? 'border-transparent text-white'
                  : 'border-gray-700 text-gray-400 hover:text-gray-200 bg-gray-800'
                }
              `}
              style={
                isSelected
                  ? { backgroundColor: action.color, boxShadow: `0 0 8px ${action.color}33` }
                  : undefined
              }
            >
              {action.label}
            </button>
          );
        })}
      </div>

      {/* Amount input + Apply */}
      {selectedAction && (
        <div className="flex items-center gap-1.5 fade-in">
          {needsAmount && (
            <div className="relative flex-1">
              <span
                className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500 text-[11px]"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                $
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="w-full bg-gray-800 border border-gray-700 text-gray-200 text-xs rounded pl-5 pr-2 py-1 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
                onKeyDown={(e) => { if (e.key === 'Enter' && canApply) handleApply(); }}
              />
            </div>
          )}
          <button
            type="button"
            onClick={handleApply}
            disabled={!canApply}
            className={`
              px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer
              ${canApply
                ? 'bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30'
                : 'text-gray-600 cursor-not-allowed'
              }
            `}
          >
            Go
          </button>
        </div>
      )}
    </div>
  );
}
