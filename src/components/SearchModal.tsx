import { useEffect, useMemo, useRef, useState } from 'react';
import type { Page } from '../types';

interface Props {
  pages: Page[];
  onOpenPage: (id: string) => void;
  onClose: () => void;
}

export default function SearchModal({ pages, onOpenPage, onClose }: Props) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...pages].sort((a, b) => b.updatedAt - a.updatedAt);
    if (!q) return sorted.slice(0, 8);
    return sorted.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.blocks.some((b) => b.text.toLowerCase().includes(q))
    );
  }, [pages, query]);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected((s) => Math.min(s + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected((s) => Math.max(s - 1, 0));
    } else if (e.key === 'Enter' && results[selected]) {
      onOpenPage(results[selected].id);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="search-modal" onClick={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          className="search-input"
          placeholder="Search pages..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <div className="search-results">
          {results.length === 0 && <div className="search-empty">No results found</div>}
          {results.map((page, i) => (
            <button
              key={page.id}
              className={`search-result ${i === selected ? 'selected' : ''}`}
              onMouseEnter={() => setSelected(i)}
              onClick={() => onOpenPage(page.id)}
            >
              <span className="search-result-icon">{page.icon ?? '📄'}</span>
              <span className="search-result-title">{page.title || 'Untitled'}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
