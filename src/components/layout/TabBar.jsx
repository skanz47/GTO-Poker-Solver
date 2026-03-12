const TABS = [
  { id: 'solver', label: 'Solver' },
  { id: 'handlog', label: 'Hand Log' },
];

export default function TabBar({ activeTab, onTabChange }) {
  return (
    <nav className="flex border-b border-white/5 bg-[#13171C]">
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`relative px-6 py-3 text-sm font-medium transition-colors cursor-pointer
              ${isActive ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
          >
            {tab.label}
            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500" />
            )}
          </button>
        );
      })}
    </nav>
  );
}
