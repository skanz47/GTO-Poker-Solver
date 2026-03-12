import { useState, useEffect } from 'react';
import useGameStore from '../../stores/gameStore';
import { POSITIONS_BY_TABLE_SIZE } from '../../engine/constants';
import PositionSelect from './PositionSelect';

export default function SessionSetup({ isOpen, onClose }) {
  const {
    smallBlind,
    bigBlind,
    stackSize,
    numPlayers,
    position,
    sessionStarted,
    setupSession,
    updateSession,
  } = useGameStore();

  const [form, setForm] = useState({
    smallBlind: smallBlind,
    bigBlind: bigBlind,
    stackSize: stackSize,
    numPlayers: numPlayers,
    position: position,
  });

  // Sync form when store changes (e.g., opening modal for editing)
  useEffect(() => {
    if (isOpen) {
      setForm({
        smallBlind,
        bigBlind,
        stackSize,
        numPlayers,
        position,
      });
    }
  }, [isOpen, smallBlind, bigBlind, stackSize, numPlayers, position]);

  const availablePositions = POSITIONS_BY_TABLE_SIZE[form.numPlayers] || [];

  // If current position is not valid for new player count, pick a default
  useEffect(() => {
    if (availablePositions.length > 0 && !availablePositions.includes(form.position)) {
      setForm((prev) => ({ ...prev, position: availablePositions[0] }));
    }
  }, [form.numPlayers, availablePositions, form.position]);

  if (!isOpen) return null;

  const canClose = sessionStarted;
  const isUpdate = sessionStarted;

  function handleSubmit(e) {
    e.preventDefault();

    const config = {
      smallBlind: Number(form.smallBlind),
      bigBlind: Number(form.bigBlind),
      stackSize: Number(form.stackSize),
      numPlayers: Number(form.numPlayers),
      position: form.position,
    };

    if (isUpdate) {
      updateSession(config);
    } else {
      setupSession(config);
    }

    onClose();
  }

  function handleField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div
        className={`absolute inset-0 bg-black/70 backdrop-blur-sm
          ${canClose ? 'cursor-pointer' : ''}`}
        onClick={canClose ? onClose : undefined}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md mx-4 bg-[#13171C] border border-white/10 rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-2">
          <h2 className="text-lg font-bold text-white">
            {isUpdate ? 'Edit Session' : 'Session Setup'}
          </h2>
          {canClose && (
            <button
              type="button"
              onClick={onClose}
              className="text-gray-500 hover:text-gray-300 transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-5">
          {/* Blinds row */}
          <div className="grid grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="text-sm text-gray-400">Small Blind ($)</span>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={form.smallBlind}
                onChange={(e) => handleField('smallBlind', e.target.value)}
                className="w-full px-3 py-2 text-white bg-white/5 border border-white/10 rounded-lg
                           focus:outline-none focus:border-emerald-500/50 transition-colors"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-sm text-gray-400">Big Blind ($)</span>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={form.bigBlind}
                onChange={(e) => handleField('bigBlind', e.target.value)}
                className="w-full px-3 py-2 text-white bg-white/5 border border-white/10 rounded-lg
                           focus:outline-none focus:border-emerald-500/50 transition-colors"
              />
            </label>
          </div>

          {/* Stack Size */}
          <label className="block space-y-1.5">
            <span className="text-sm text-gray-400">Stack Size ($)</span>
            <input
              type="number"
              min="1"
              step="1"
              value={form.stackSize}
              onChange={(e) => handleField('stackSize', e.target.value)}
              className="w-full px-3 py-2 text-white bg-white/5 border border-white/10 rounded-lg
                         focus:outline-none focus:border-emerald-500/50 transition-colors"
            />
          </label>

          {/* Number of Players */}
          <label className="block space-y-1.5">
            <span className="text-sm text-gray-400">Number of Players</span>
            <select
              value={form.numPlayers}
              onChange={(e) => handleField('numPlayers', Number(e.target.value))}
              className="w-full px-3 py-2 text-white bg-white/5 border border-white/10 rounded-lg
                         focus:outline-none focus:border-emerald-500/50 transition-colors appearance-none cursor-pointer"
            >
              {Array.from({ length: 9 }, (_, i) => i + 2).map((n) => (
                <option key={n} value={n} className="bg-[#13171C]">
                  {n} Players
                </option>
              ))}
            </select>
          </label>

          {/* Position */}
          <div className="space-y-1.5">
            <span className="text-sm text-gray-400">Position</span>
            <PositionSelect
              positions={availablePositions}
              value={form.position}
              onChange={(pos) => handleField('position', pos)}
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-2.5 text-sm font-semibold text-white bg-emerald-600 rounded-lg
                       hover:bg-emerald-500 transition-colors cursor-pointer"
          >
            {isUpdate ? 'Update' : 'Start Session'}
          </button>
        </form>
      </div>
    </div>
  );
}
