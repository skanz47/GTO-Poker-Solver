import { useState, useRef } from 'react';

export default function Tooltip({ text, children }) {
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef(null);

  function show() {
    clearTimeout(timeoutRef.current);
    setVisible(true);
  }

  function hide() {
    timeoutRef.current = setTimeout(() => setVisible(false), 100);
  }

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}

      {visible && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50
                     px-3 py-1.5 text-xs text-gray-200 whitespace-nowrap
                     bg-[#1E2328] border border-white/10 rounded-lg shadow-xl
                     pointer-events-none"
        >
          {text}
          {/* Arrow */}
          <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#1E2328]" />
        </span>
      )}
    </span>
  );
}
