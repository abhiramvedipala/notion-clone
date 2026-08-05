import type { Block, BlockType, Page, Workspace } from './types';

const STORAGE_KEY = 'notion-clone-workspace-v1';

export const COVER_GRADIENTS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
  'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
];

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function newBlock(type: BlockType = 'paragraph', text = ''): Block {
  return { id: uid(), type, text, checked: false };
}

export function newPage(parentId: string | null = null, title = ''): Page {
  return {
    id: uid(),
    title,
    icon: null,
    cover: null,
    parentId,
    childIds: [],
    blocks: [newBlock()],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

function seedWorkspace(): Workspace {
  const welcome = newPage(null, 'Getting Started');
  welcome.icon = '👋';
  welcome.cover = COVER_GRADIENTS[0];
  welcome.blocks = [
    newBlock('heading1', 'Welcome to your workspace'),
    newBlock('paragraph', 'This is a Notion-style editor. Click anywhere and start typing.'),
    newBlock('paragraph', ''),
    newBlock('heading2', 'Things to try'),
    newBlock('todo', 'Type / on an empty line to open the block menu'),
    newBlock('todo', 'Press Enter to create a new block'),
    newBlock('todo', 'Use markdown shortcuts: # for headings, - for bullets, [] for to-dos'),
    newBlock('todo', 'Press Cmd+K to search your pages'),
    newBlock('paragraph', ''),
    newBlock('callout', 'Hover over a page in the sidebar to add sub-pages or delete pages.'),
    newBlock('paragraph', ''),
    newBlock('quote', 'The best way to learn is to play around — everything autosaves.'),
  ];

  const ideas = newPage(welcome.id, 'Ideas');
  ideas.icon = '💡';
  ideas.blocks = [
    newBlock('paragraph', 'A scratchpad for your ideas. This is a sub-page of Getting Started.'),
  ];
  welcome.childIds = [ideas.id];

  const tasks = newPage(null, 'Tasks');
  tasks.icon = '✅';
  tasks.blocks = [
    newBlock('heading2', 'Today'),
    newBlock('todo', 'Customize this workspace'),
    newBlock('todo', 'Make it your own'),
  ];

  return {
    pages: {
      [welcome.id]: welcome,
      [ideas.id]: ideas,
      [tasks.id]: tasks,
    },
    rootIds: [welcome.id, tasks.id],
    activePageId: welcome.id,
    theme: 'light',
  };
}

export function loadWorkspace(): Workspace {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const ws = JSON.parse(raw) as Workspace;
      if (ws.pages && ws.rootIds) return ws;
    }
  } catch {
    // fall through to seed
  }
  return seedWorkspace();
}

export function saveWorkspace(ws: Workspace) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ws));
}

/** Collect a page id plus all descendant ids. */
export function collectSubtree(ws: Workspace, pageId: string): string[] {
  const page = ws.pages[pageId];
  if (!page) return [];
  return [pageId, ...page.childIds.flatMap((c) => collectSubtree(ws, c))];
}

/** Ancestor chain from root to the page itself, for breadcrumbs. */
export function ancestorChain(ws: Workspace, pageId: string): Page[] {
  const chain: Page[] = [];
  let current: Page | undefined = ws.pages[pageId];
  while (current) {
    chain.unshift(current);
    current = current.parentId ? ws.pages[current.parentId] : undefined;
  }
  return chain;
}
