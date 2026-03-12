const BADGE_STYLES = {
  FOLD:  'bg-red-500/20 text-red-400',
  CALL:  'bg-emerald-500/20 text-emerald-400',
  RAISE: 'bg-amber-500/20 text-amber-400',
  CHECK: 'bg-blue-500/20 text-blue-400',
  BET:   'bg-amber-500/20 text-amber-400',
  '+EV': 'bg-emerald-500/20 text-emerald-400',
  '-EV': 'bg-red-500/20 text-red-400',
};

export default function Badge({ type, children }) {
  const style = BADGE_STYLES[type] || 'bg-gray-500/20 text-gray-400';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide ${style}`}
    >
      {children}
    </span>
  );
}
