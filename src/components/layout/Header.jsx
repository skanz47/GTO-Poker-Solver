import useGameStore from '../../stores/gameStore';

export default function Header({ onEditSession }) {
  const { smallBlind, bigBlind, stackSize, position, sessionStarted } =
    useGameStore();

  return (
    <header className="flex items-center justify-between px-6 py-3 bg-[#13171C] border-b border-white/5">
      <h1 className="text-xl font-bold tracking-tight text-white font-['DM_Sans',sans-serif]">
        China Doll - GTO Poker Solver
      </h1>

      {sessionStarted && (
        <button
          type="button"
          onClick={onEditSession}
          className="flex items-center gap-3 px-4 py-1.5 text-sm text-gray-400
                     rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
        >
          <span>
            Blinds:{' '}
            <span className="text-white">
              ${smallBlind}/${bigBlind}
            </span>
          </span>
          <span className="text-white/20">|</span>
          <span>
            Stack: <span className="text-white">${stackSize}</span>
          </span>
          <span className="text-white/20">|</span>
          <span>
            Position: <span className="text-white">{position}</span>
          </span>
        </button>
      )}
    </header>
  );
}
