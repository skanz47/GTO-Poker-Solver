import { useMemo } from 'react';

const SUIT_SYMBOLS = { s: '\u2660', h: '\u2665', d: '\u2666', c: '\u2663' };

const SIZE_CLASSES = {
  sm: {
    wrapper: 'w-10 h-14 rounded-md',
    rank: 'text-[11px]',
    suit: 'text-[9px]',
    center: 'text-base',
    pad: 2,
  },
  md: {
    wrapper: 'w-14 h-20 rounded-lg',
    rank: 'text-sm',
    suit: 'text-[11px]',
    center: 'text-xl',
    pad: 3,
  },
  lg: {
    wrapper: 'w-20 h-28 rounded-xl',
    rank: 'text-lg',
    suit: 'text-sm',
    center: 'text-2xl',
    pad: 5,
  },
};

export default function CardGraphic({ card, size = 'md' }) {
  const s = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  const displayRank = useMemo(() => {
    if (!card) return '';
    return card.rank === 'T' ? '10' : card.rank;
  }, [card]);

  const suitSymbol = card ? (SUIT_SYMBOLS[card.suit] || card.suit) : '';
  const isRed = card && (card.suit === 'h' || card.suit === 'd');
  const color = isRed ? '#dc2626' : '#1a1a2e';

  if (!card) {
    return (
      <div
        className={`${s.wrapper} border-2 border-dashed border-gray-600 bg-gray-900/50 flex items-center justify-center select-none shrink-0`}
        aria-label="Empty card slot"
      >
        <span className="text-gray-600 text-lg">?</span>
      </div>
    );
  }

  return (
    <div
      className={`${s.wrapper} bg-white shadow-md shadow-black/40 select-none shrink-0 card-enter relative overflow-hidden`}
      style={{ padding: s.pad }}
      aria-label={`${displayRank}${suitSymbol}`}
    >
      {/* Top-left corner */}
      <div className="absolute top-0 left-0 flex flex-col items-center leading-none" style={{ padding: s.pad }}>
        <span className={`${s.rank} font-bold leading-none`} style={{ color, fontFamily: "'JetBrains Mono', monospace" }}>
          {displayRank}
        </span>
        <span className={`${s.suit} leading-none`} style={{ color }}>
          {suitSymbol}
        </span>
      </div>

      {/* Center suit watermark */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`${s.center} opacity-20`} style={{ color }}>
          {suitSymbol}
        </span>
      </div>

      {/* Bottom-right corner (rotated) */}
      <div className="absolute bottom-0 right-0 flex flex-col items-center leading-none rotate-180" style={{ padding: s.pad }}>
        <span className={`${s.rank} font-bold leading-none`} style={{ color, fontFamily: "'JetBrains Mono', monospace" }}>
          {displayRank}
        </span>
        <span className={`${s.suit} leading-none`} style={{ color }}>
          {suitSymbol}
        </span>
      </div>
    </div>
  );
}
