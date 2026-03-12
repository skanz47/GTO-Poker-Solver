import useGameStore from '../../stores/gameStore';

export default function Footer() {
  const calcTimeMs = useGameStore((s) => s.calcTimeMs);
  const simCount = useGameStore((s) => s.simCount);

  return (
    <footer className="flex items-center justify-between px-6 py-2 text-xs text-gray-600 bg-[#0A0D10] border-t border-white/5">
      <span>
        Calc: <span className="text-gray-500">{calcTimeMs}ms</span>
      </span>
      <span>
        Simulations: <span className="text-gray-500">{simCount.toLocaleString()}</span>
      </span>
    </footer>
  );
}
