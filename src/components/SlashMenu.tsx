import { useEffect, useRef } from 'react';
import type { BlockType } from '../types';
import { filterSlashOptions, type SlashOption } from '../lib/blockOptions';

export { filterSlashOptions };
export type { SlashOption };

interface Props {
  options: SlashOption[];
  selectedIndex: number;
  position: { top: number; left: number };
  onSelect: (type: BlockType) => void;
  onHover: (index: number) => void;
}

export default function SlashMenu({ options, selectedIndex, position, onSelect, onHover }: Props) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listRef.current?.children[selectedIndex] as HTMLElement | undefined;
    el?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  return (
    <div className="slash-menu" style={{ top: position.top, left: position.left }}>
      <div className="slash-menu-label">Basic blocks</div>
      <div ref={listRef}>
        {options.length === 0 && <div className="slash-empty">No results</div>}
        {options.map((opt, i) => (
          <button
            key={opt.type}
            className={`slash-option ${i === selectedIndex ? 'selected' : ''}`}
            onMouseEnter={() => onHover(i)}
            onMouseDown={(e) => {
              e.preventDefault();
              onSelect(opt.type);
            }}
          >
            <span className="slash-option-icon">{opt.icon}</span>
            <span>
              <span className="slash-option-label">{opt.label}</span>
              <span className="slash-option-desc">{opt.desc}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
