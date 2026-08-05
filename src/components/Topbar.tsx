import type { Workspace } from '../types';
import { ancestorChain } from '../store';

interface Props {
  ws: Workspace;
  sidebarOpen: boolean;
  onExpandSidebar: () => void;
  onOpenPage: (id: string) => void;
}

export default function Topbar({ ws, sidebarOpen, onExpandSidebar, onOpenPage }: Props) {
  const chain = ws.activePageId ? ancestorChain(ws, ws.activePageId) : [];
  return (
    <header className="topbar">
      {!sidebarOpen && (
        <button className="icon-btn" title="Open sidebar" onClick={onExpandSidebar}>
          »
        </button>
      )}
      <nav className="breadcrumbs">
        {chain.map((page, i) => (
          <span key={page.id} className="crumb-wrap">
            {i > 0 && <span className="crumb-sep">/</span>}
            <button className="crumb" onClick={() => onOpenPage(page.id)}>
              {page.icon && <span className="crumb-icon">{page.icon}</span>}
              {page.title || 'Untitled'}
            </button>
          </span>
        ))}
      </nav>
    </header>
  );
}
