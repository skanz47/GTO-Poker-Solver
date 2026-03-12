export default function PositionSelect({ positions, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {positions.map((pos) => {
        const isActive = value === pos;
        return (
          <button
            key={pos}
            type="button"
            onClick={() => onChange(pos)}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg border transition-all cursor-pointer
              ${
                isActive
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.15)]'
                  : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20 hover:text-gray-300'
              }`}
          >
            {pos}
          </button>
        );
      })}
    </div>
  );
}
