import { useCallback, useEffect, useRef, useState } from 'react';
import type { Block, BlockType, Page } from '../types';
import { COVER_GRADIENTS, newBlock } from '../store';
import { getCaretOffset, setCaretOffset } from '../lib/caret';
import BlockRow from './BlockRow';
import SlashMenu, { filterSlashOptions } from './SlashMenu';
import EmojiPicker from './EmojiPicker';
import { MD_SHORTCUTS, stripSlashQuery } from '../lib/blockOptions';

interface Props {
  page: Page;
  onUpdatePage: (pageId: string, patch: Partial<Page>) => void;
}

interface SlashState {
  blockId: string;
  query: string;
  top: number;
  left: number;
}

const CONTINUING_TYPES: BlockType[] = ['todo', 'bulleted', 'numbered'];

export default function Editor({ page, onUpdatePage }: Props) {
  const [slash, setSlash] = useState<SlashState | null>(null);
  const [slashIndex, setSlashIndex] = useState(0);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);
  const dragIdRef = useRef<string | null>(null);
  const focusReq = useRef<{ blockId: string; offset: number } | null>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const blocks = page.blocks;

  // Handlers are captured by memoized BlockRows, so they must read the latest
  // state through refs — a stale closure would overwrite newer edits.
  const blocksRef = useRef(blocks);
  blocksRef.current = blocks;
  const slashRef = useRef<SlashState | null>(slash);
  slashRef.current = slash;
  const slashIndexRef = useRef(slashIndex);
  slashIndexRef.current = slashIndex;

  const setBlocks = useCallback(
    (next: Block[]) => onUpdatePage(page.id, { blocks: next }),
    [page.id, onUpdatePage]
  );

  // Keep the title contenteditable in sync without clobbering the caret.
  useEffect(() => {
    if (titleRef.current && titleRef.current.textContent !== page.title) {
      titleRef.current.textContent = page.title;
    }
  });

  // Apply any pending focus request after the block list re-renders.
  useEffect(() => {
    const req = focusReq.current;
    if (!req) return;
    focusReq.current = null;
    const el = bodyRef.current?.querySelector<HTMLElement>(
      `[data-block-id="${req.blockId}"]`
    );
    if (el) {
      el.focus();
      if (el.isContentEditable) setCaretOffset(el, req.offset);
    }
  }, [blocks]);

  const requestFocus = (blockId: string, offset: number) => {
    focusReq.current = { blockId, offset };
  };

  const indexOf = (id: string) => blocksRef.current.findIndex((b) => b.id === id);

  const changeText = (id: string, text: string, el: HTMLElement) => {
    const blocks = blocksRef.current;
    setBlocks(blocks.map((b) => (b.id === id ? { ...b, text } : b)));
    const slash = slashRef.current;
    if (slash && slash.blockId === id) {
      const slashPos = text.indexOf('/');
      if (slashPos === -1) {
        setSlash(null);
      } else {
        setSlash({ ...slash, query: text.slice(slashPos + 1) });
        setSlashIndex(0);
      }
    }
    void el;
  };

  const convertBlock = (id: string, type: BlockType, text?: string) => {
    setBlocks(
      blocksRef.current.map((b) => (b.id === id ? { ...b, type, text: text ?? b.text } : b))
    );
  };

  const applySlashSelection = (type: BlockType) => {
    const slash = slashRef.current;
    if (!slash) return;
    const blocks = blocksRef.current;
    const i = indexOf(slash.blockId);
    if (i === -1) return;
    const stripped = stripSlashQuery(blocks[i].text);
    let next: Block[];
    if (type === 'divider') {
      const para = newBlock('paragraph', stripped);
      next = [
        ...blocks.slice(0, i),
        { ...blocks[i], type: 'divider', text: '' },
        para,
        ...blocks.slice(i + 1),
      ];
      requestFocus(para.id, 0);
    } else {
      next = blocks.map((b, j) => (j === i ? { ...b, type, text: stripped } : b));
      requestFocus(blocks[i].id, stripped.length);
    }
    setBlocks(next);
    setSlash(null);
  };

  const insertBlockAfter = (id: string, type: BlockType = 'paragraph', text = '') => {
    const blocks = blocksRef.current;
    const i = indexOf(id);
    if (i === -1) return;
    const b = newBlock(type, text);
    setBlocks([...blocks.slice(0, i + 1), b, ...blocks.slice(i + 1)]);
    requestFocus(b.id, 0);
  };

  const removeBlock = (id: string) => {
    const blocks = blocksRef.current;
    const i = indexOf(id);
    if (i === -1) return;
    let next = blocks.filter((b) => b.id !== id);
    if (next.length === 0) {
      const b = newBlock();
      next = [b];
      requestFocus(b.id, 0);
    } else {
      const prev = next[Math.max(0, i - 1)];
      requestFocus(prev.id, prev.text.length);
    }
    setBlocks(next);
  };

  const handleKeyDown = (e: React.KeyboardEvent, block: Block, el: HTMLElement) => {
    const blocks = blocksRef.current;
    const slash = slashRef.current;
    // Slash menu navigation intercepts keys while open.
    if (slash && slash.blockId === block.id) {
      const options = filterSlashOptions(slash.query);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSlashIndex((s) => Math.min(s + 1, options.length - 1));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSlashIndex((s) => Math.max(s - 1, 0));
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        const opt = options[slashIndexRef.current];
        if (opt) applySlashSelection(opt.type);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setSlash(null);
        return;
      }
    }

    const offset = getCaretOffset(el);
    const text = el.textContent ?? '';
    const i = indexOf(block.id);

    if (e.key === '/' && !slash) {
      const rect = el.getBoundingClientRect();
      setSlash({ blockId: block.id, query: '', top: rect.bottom + 6, left: rect.left });
      setSlashIndex(0);
      return; // let the '/' character be typed
    }

    if (e.key === ' ' && block.type === 'paragraph') {
      const prefix = text.slice(0, offset);
      const target = MD_SHORTCUTS[prefix];
      if (target && offset === prefix.length) {
        e.preventDefault();
        if (target === 'code' || prefix === '```') {
          convertBlock(block.id, 'code', text.slice(offset));
        } else {
          convertBlock(block.id, target, text.slice(offset));
        }
        requestFocus(block.id, 0);
        return;
      }
    }

    if (e.key === 'Enter') {
      if (block.type === 'code' && !e.shiftKey) {
        e.preventDefault();
        document.execCommand('insertText', false, '\n');
        return;
      }
      e.preventDefault();
      // Empty list-ish block: convert back to paragraph instead of continuing.
      if (
        text.length === 0 &&
        block.type !== 'paragraph' &&
        CONTINUING_TYPES.includes(block.type)
      ) {
        convertBlock(block.id, 'paragraph');
        requestFocus(block.id, 0);
        return;
      }
      const before = text.slice(0, offset);
      const after = text.slice(offset);
      const nextType: BlockType = CONTINUING_TYPES.includes(block.type)
        ? block.type
        : 'paragraph';
      const b = newBlock(nextType, after);
      const next = blocks.map((x, j) => (j === i ? { ...x, text: before } : x));
      setBlocks([...next.slice(0, i + 1), b, ...next.slice(i + 1)]);
      requestFocus(b.id, 0);
      return;
    }

    if (e.key === 'Backspace') {
      const sel = window.getSelection();
      const collapsed = sel ? sel.isCollapsed : true;
      if (offset === 0 && collapsed) {
        e.preventDefault();
        if (block.type !== 'paragraph') {
          convertBlock(block.id, 'paragraph');
          requestFocus(block.id, 0);
          return;
        }
        if (i > 0) {
          const prev = blocks[i - 1];
          if (prev.type === 'divider') {
            setBlocks(blocks.filter((b) => b.id !== prev.id));
            requestFocus(block.id, 0);
            return;
          }
          const merged = blocks
            .map((b, j) => (j === i - 1 ? { ...b, text: b.text + text } : b))
            .filter((b) => b.id !== block.id);
          setBlocks(merged);
          requestFocus(prev.id, prev.text.length);
        }
        return;
      }
    }

    if (e.key === 'ArrowUp' && offset === 0 && i > 0) {
      e.preventDefault();
      const prev = blocks[i - 1];
      requestFocus(prev.id, prev.text.length);
      setBlocks([...blocks]); // trigger the focus effect
      return;
    }
    if (e.key === 'ArrowDown' && offset === text.length && i < blocks.length - 1) {
      e.preventDefault();
      requestFocus(blocks[i + 1].id, 0);
      setBlocks([...blocks]);
      return;
    }
  };

  const toggleCheck = (id: string) => {
    setBlocks(
      blocksRef.current.map((b) => (b.id === id ? { ...b, checked: !b.checked } : b))
    );
  };

  const handleDrop = (targetId: string) => {
    const blocks = blocksRef.current;
    const dragId = dragIdRef.current;
    dragIdRef.current = null;
    setDropTargetId(null);
    if (!dragId || dragId === targetId) return;
    const from = indexOf(dragId);
    const dragged = blocks[from];
    const without = blocks.filter((b) => b.id !== dragId);
    const to = without.findIndex((b) => b.id === targetId);
    if (from === -1 || to === -1) return;
    setBlocks([...without.slice(0, to + 1), dragged, ...without.slice(to + 1)]);
  };

  const handleBodyClick = (e: React.MouseEvent) => {
    // Clicking empty space below the last block starts a new line.
    if (e.target !== e.currentTarget) return;
    const blocks = blocksRef.current;
    const last = blocks[blocks.length - 1];
    if (last && last.type === 'paragraph' && last.text === '') {
      requestFocus(last.id, 0);
      setBlocks([...blocks]);
    } else {
      const b = newBlock();
      setBlocks([...blocks, b]);
      requestFocus(b.id, 0);
    }
  };

  // Numbered list indices: count consecutive numbered blocks.
  const numberedIndices: number[] = [];
  let counter = 0;
  for (const b of blocks) {
    counter = b.type === 'numbered' ? counter + 1 : 0;
    numberedIndices.push(counter);
  }

  const slashOptions = slash ? filterSlashOptions(slash.query) : [];

  return (
    <div className="editor-scroll">
      {page.cover && (
        <div className="page-cover" style={{ background: page.cover }}>
          <div className="cover-actions">
            <button
              className="btn-small"
              onClick={() => {
                const idx = COVER_GRADIENTS.indexOf(page.cover!);
                const next = COVER_GRADIENTS[(idx + 1) % COVER_GRADIENTS.length];
                onUpdatePage(page.id, { cover: next });
              }}
            >
              Change
            </button>
            <button className="btn-small" onClick={() => onUpdatePage(page.id, { cover: null })}>
              Remove
            </button>
          </div>
        </div>
      )}

      <div className={`editor ${page.cover ? 'has-cover' : ''}`}>
        <div className="page-head">
          {page.icon && (
            <button className="page-icon" onClick={() => setEmojiOpen(true)}>
              {page.icon}
            </button>
          )}
          {emojiOpen && (
            <EmojiPicker
              onPick={(emoji) => {
                onUpdatePage(page.id, { icon: emoji });
                setEmojiOpen(false);
              }}
              onRemove={() => {
                onUpdatePage(page.id, { icon: null });
                setEmojiOpen(false);
              }}
              onClose={() => setEmojiOpen(false)}
            />
          )}
          <div className="page-head-actions">
            {!page.icon && (
              <button className="btn-ghost" onClick={() => setEmojiOpen(true)}>
                😀 Add icon
              </button>
            )}
            {!page.cover && (
              <button
                className="btn-ghost"
                onClick={() =>
                  onUpdatePage(page.id, {
                    cover: COVER_GRADIENTS[Math.floor(Math.random() * COVER_GRADIENTS.length)],
                  })
                }
              >
                🖼 Add cover
              </button>
            )}
          </div>
          <div
            ref={titleRef}
            className="page-title"
            contentEditable
            suppressContentEditableWarning
            data-placeholder="Untitled"
            onInput={() => onUpdatePage(page.id, { title: titleRef.current?.textContent ?? '' })}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                if (blocks[0]) {
                  requestFocus(blocks[0].id, 0);
                  setBlocks([...blocks]);
                }
              }
            }}
          />
        </div>

        <div className="blocks" ref={bodyRef} onClick={handleBodyClick}>
          {blocks.map((block, i) => (
            <BlockRow
              key={block.id}
              block={block}
              numberedIndex={numberedIndices[i]}
              isDropTarget={dropTargetId === block.id}
              onChangeText={changeText}
              onKeyDown={handleKeyDown}
              onToggleCheck={toggleCheck}
              onAddBelow={(id) => insertBlockAfter(id)}
              onDragStart={(id) => (dragIdRef.current = id)}
              onDragOver={(e, id) => {
                e.preventDefault();
                if (dropTargetId !== id) setDropTargetId(id);
              }}
              onDrop={handleDrop}
              onRemove={removeBlock}
              onFocusRequest={requestFocus}
            />
          ))}
        </div>
      </div>

      {slash && (
        <SlashMenu
          options={slashOptions}
          selectedIndex={slashIndex}
          position={{ top: slash.top, left: slash.left }}
          onSelect={applySlashSelection}
          onHover={setSlashIndex}
        />
      )}
    </div>
  );
}
