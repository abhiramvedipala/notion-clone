import { memo, useEffect, useRef } from 'react';
import type { Block } from '../types';

interface Props {
  block: Block;
  numberedIndex: number;
  isDropTarget: boolean;
  onChangeText: (id: string, text: string, el: HTMLElement) => void;
  onKeyDown: (e: React.KeyboardEvent, block: Block, el: HTMLElement) => void;
  onToggleCheck: (id: string) => void;
  onAddBelow: (id: string) => void;
  onDragStart: (id: string) => void;
  onDragOver: (e: React.DragEvent, id: string) => void;
  onDrop: (id: string) => void;
  onRemove: (id: string) => void;
  onFocusRequest: (id: string, offset: number) => void;
}

const PLACEHOLDERS: Record<string, string> = {
  paragraph: "Type '/' for commands",
  heading1: 'Heading 1',
  heading2: 'Heading 2',
  heading3: 'Heading 3',
  todo: 'To-do',
  bulleted: 'List item',
  numbered: 'List item',
  quote: 'Quote',
  code: 'Write some code...',
  callout: 'Type something...',
};

function BlockRow(props: Props) {
  const { block, numberedIndex } = props;
  const ref = useRef<HTMLDivElement>(null);

  // Keep the contenteditable DOM in sync with the store without clobbering
  // the caret while the user types (DOM and store are equal in that case).
  useEffect(() => {
    if (ref.current && ref.current.textContent !== block.text) {
      ref.current.textContent = block.text;
    }
  });

  if (block.type === 'divider') {
    return (
      <div
        className={`block-row divider-row ${props.isDropTarget ? 'drop-target' : ''}`}
        onDragOver={(e) => props.onDragOver(e, block.id)}
        onDrop={() => props.onDrop(block.id)}
      >
        <BlockHandles {...props} />
        <div
          className="block-divider"
          tabIndex={0}
          data-block-id={block.id}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' || e.key === 'Delete') {
              e.preventDefault();
              props.onRemove(block.id);
            }
          }}
        >
          <hr />
        </div>
      </div>
    );
  }

  const editable = (
    <div
      ref={ref}
      className={`block-content block-${block.type}`}
      contentEditable
      suppressContentEditableWarning
      spellCheck={block.type !== 'code'}
      data-block-id={block.id}
      data-placeholder={PLACEHOLDERS[block.type] ?? ''}
      onInput={() => props.onChangeText(block.id, ref.current?.textContent ?? '', ref.current!)}
      onKeyDown={(e) => props.onKeyDown(e, block, ref.current!)}
    />
  );

  let body = editable;
  if (block.type === 'todo') {
    body = (
      <div className="todo-wrap">
        <input
          type="checkbox"
          className="todo-check"
          checked={!!block.checked}
          onChange={() => props.onToggleCheck(block.id)}
        />
        <div className={`todo-text ${block.checked ? 'done' : ''}`}>{editable}</div>
      </div>
    );
  } else if (block.type === 'bulleted') {
    body = (
      <div className="list-wrap">
        <span className="list-marker">•</span>
        {editable}
      </div>
    );
  } else if (block.type === 'numbered') {
    body = (
      <div className="list-wrap">
        <span className="list-marker">{numberedIndex}.</span>
        {editable}
      </div>
    );
  } else if (block.type === 'callout') {
    body = (
      <div className="callout-wrap">
        <span className="callout-icon">💡</span>
        {editable}
      </div>
    );
  }

  return (
    <div
      className={`block-row ${props.isDropTarget ? 'drop-target' : ''}`}
      onDragOver={(e) => props.onDragOver(e, block.id)}
      onDrop={() => props.onDrop(block.id)}
    >
      <BlockHandles {...props} />
      {body}
    </div>
  );
}

function BlockHandles(props: Props) {
  return (
    <div className="block-handles" contentEditable={false}>
      <button
        className="block-handle-btn"
        title="Add block below"
        onClick={() => props.onAddBelow(props.block.id)}
      >
        +
      </button>
      <button
        className="block-handle-btn drag"
        title="Drag to move"
        draggable
        onDragStart={() => props.onDragStart(props.block.id)}
      >
        ⠿
      </button>
    </div>
  );
}

export default memo(BlockRow, (prev, next) => {
  return (
    prev.block === next.block &&
    prev.numberedIndex === next.numberedIndex &&
    prev.isDropTarget === next.isDropTarget
  );
});
