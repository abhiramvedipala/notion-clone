import type { BlockType } from '../types';

export interface SlashOption {
  type: BlockType;
  label: string;
  desc: string;
  icon: string;
  keywords: string;
}

export const SLASH_OPTIONS: SlashOption[] = [
  { type: 'paragraph', label: 'Text', desc: 'Just start writing with plain text.', icon: 'Aa', keywords: 'text plain paragraph' },
  { type: 'heading1', label: 'Heading 1', desc: 'Big section heading.', icon: 'H1', keywords: 'heading1 h1 title big' },
  { type: 'heading2', label: 'Heading 2', desc: 'Medium section heading.', icon: 'H2', keywords: 'heading2 h2 subtitle' },
  { type: 'heading3', label: 'Heading 3', desc: 'Small section heading.', icon: 'H3', keywords: 'heading3 h3' },
  { type: 'todo', label: 'To-do list', desc: 'Track tasks with a checkbox.', icon: '☑', keywords: 'todo task checkbox check' },
  { type: 'bulleted', label: 'Bulleted list', desc: 'Create a simple bulleted list.', icon: '•', keywords: 'bullet list unordered' },
  { type: 'numbered', label: 'Numbered list', desc: 'Create a list with numbering.', icon: '1.', keywords: 'numbered list ordered' },
  { type: 'quote', label: 'Quote', desc: 'Capture a quote.', icon: '❝', keywords: 'quote blockquote citation' },
  { type: 'divider', label: 'Divider', desc: 'Visually divide blocks.', icon: '—', keywords: 'divider line separator hr' },
  { type: 'code', label: 'Code', desc: 'Capture a code snippet.', icon: '</>', keywords: 'code snippet monospace' },
  { type: 'callout', label: 'Callout', desc: 'Make writing stand out.', icon: '💡', keywords: 'callout highlight box' },
];

export function filterSlashOptions(query: string): SlashOption[] {
  const q = query.trim().toLowerCase();
  if (!q) return SLASH_OPTIONS;
  return SLASH_OPTIONS.filter(
    (o) => o.label.toLowerCase().includes(q) || o.keywords.includes(q)
  );
}

/** Markdown prefixes that convert a paragraph into another block type on space. */
export const MD_SHORTCUTS: Record<string, BlockType> = {
  '#': 'heading1',
  '##': 'heading2',
  '###': 'heading3',
  '-': 'bulleted',
  '*': 'bulleted',
  '1.': 'numbered',
  '[]': 'todo',
  '>': 'quote',
  '```': 'code',
};

/**
 * Text left in a block once the trailing "/query" is stripped, i.e. what the
 * block keeps after a slash-menu pick.
 */
export function stripSlashQuery(text: string): string {
  const at = text.indexOf('/');
  return at === -1 ? text : text.slice(0, at);
}
