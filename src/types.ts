export type BlockType =
  | 'paragraph'
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'todo'
  | 'bulleted'
  | 'numbered'
  | 'quote'
  | 'divider'
  | 'code'
  | 'callout';

export interface Block {
  id: string;
  type: BlockType;
  text: string;
  checked?: boolean;
}

export interface Page {
  id: string;
  title: string;
  icon: string | null;
  cover: string | null; // CSS gradient string
  parentId: string | null;
  childIds: string[];
  blocks: Block[];
  createdAt: number;
  updatedAt: number;
}

export interface Workspace {
  pages: Record<string, Page>;
  rootIds: string[];
  activePageId: string | null;
  theme: 'light' | 'dark';
}
