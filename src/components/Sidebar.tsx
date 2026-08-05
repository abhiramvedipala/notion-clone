import { useState } from 'react';
import type { Workspace } from '../types';

interface Props {
  ws: Workspace;
  onOpenPage: (id: string) => void;
  onCreatePage: (parentId: string | null) => void;
  onDeletePage: (id: string) => void;
  onOpenSearch: () => void;
  onToggleTheme: () => void;
  onCollapse: () => void;
}

export default function Sidebar(props: Props) {
  const { ws } = props;
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="workspace-name">
          <span className="workspace-avatar">N</span>
          <span>My Workspace</span>
        </div>
        <button className="icon-btn" title="Close sidebar" onClick={props.onCollapse}>
          «
        </button>
      </div>

      <div className="sidebar-actions">
        <button className="sidebar-item" onClick={props.onOpenSearch}>
          <span className="sidebar-item-icon">🔍</span> Search
          <span className="kbd-hint">⌘K</span>
        </button>
        <button className="sidebar-item" onClick={props.onToggleTheme}>
          <span className="sidebar-item-icon">{ws.theme === 'light' ? '🌙' : '☀️'}</span>
          {ws.theme === 'light' ? 'Dark mode' : 'Light mode'}
        </button>
      </div>

      <div className="sidebar-section-label">
        Private
        <button
          className="icon-btn"
          title="New page"
          onClick={() => props.onCreatePage(null)}
        >
          +
        </button>
      </div>

      <div className="page-tree">
        {ws.rootIds.map((id) => (
          <PageTreeItem key={id} pageId={id} depth={0} {...props} />
        ))}
        {ws.rootIds.length === 0 && (
          <div className="sidebar-empty">No pages yet</div>
        )}
      </div>

      <button className="sidebar-item new-page-btn" onClick={() => props.onCreatePage(null)}>
        <span className="sidebar-item-icon">＋</span> New page
      </button>
    </aside>
  );
}

function PageTreeItem(props: Props & { pageId: string; depth: number }) {
  const { ws, pageId, depth } = props;
  const [expanded, setExpanded] = useState(true);
  const page = ws.pages[pageId];
  if (!page) return null;

  const isActive = ws.activePageId === pageId;
  const hasChildren = page.childIds.length > 0;

  return (
    <>
      <div
        className={`tree-item ${isActive ? 'active' : ''}`}
        style={{ paddingLeft: 8 + depth * 14 }}
        onClick={() => props.onOpenPage(pageId)}
      >
        <button
          className={`tree-arrow ${expanded ? 'open' : ''} ${hasChildren ? '' : 'hidden-arrow'}`}
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((v) => !v);
          }}
        >
          ▸
        </button>
        <span className="tree-icon">{page.icon ?? '📄'}</span>
        <span className="tree-title">{page.title || 'Untitled'}</span>
        <span className="tree-hover-actions">
          <button
            className="icon-btn"
            title="Delete page"
            onClick={(e) => {
              e.stopPropagation();
              props.onDeletePage(pageId);
            }}
          >
            🗑
          </button>
          <button
            className="icon-btn"
            title="Add sub-page"
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(true);
              props.onCreatePage(pageId);
            }}
          >
            +
          </button>
        </span>
      </div>
      {expanded &&
        page.childIds.map((childId) => (
          <PageTreeItem key={childId} {...props} pageId={childId} depth={depth + 1} />
        ))}
    </>
  );
}
