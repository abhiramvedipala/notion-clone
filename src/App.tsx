import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Page, Workspace } from './types';
import { collectSubtree, loadWorkspace, newPage, saveWorkspace } from './store';
import Sidebar from './components/Sidebar';
import Editor from './components/Editor';
import SearchModal from './components/SearchModal';
import Topbar from './components/Topbar';

export default function App() {
  const [ws, setWs] = useState<Workspace>(() => loadWorkspace());
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    saveWorkspace(ws);
  }, [ws]);

  useEffect(() => {
    document.documentElement.dataset.theme = ws.theme;
  }, [ws.theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const activePage = ws.activePageId ? ws.pages[ws.activePageId] : null;

  const openPage = useCallback((pageId: string) => {
    setWs((w) => ({ ...w, activePageId: pageId }));
    setSearchOpen(false);
  }, []);

  const createPage = useCallback((parentId: string | null) => {
    setWs((w) => {
      const page = newPage(parentId);
      const pages = { ...w.pages, [page.id]: page };
      let rootIds = w.rootIds;
      if (parentId && pages[parentId]) {
        pages[parentId] = {
          ...pages[parentId],
          childIds: [...pages[parentId].childIds, page.id],
        };
      } else {
        rootIds = [...w.rootIds, page.id];
      }
      return { ...w, pages, rootIds, activePageId: page.id };
    });
  }, []);

  const deletePage = useCallback((pageId: string) => {
    setWs((w) => {
      const doomed = new Set(collectSubtree(w, pageId));
      const pages: Workspace['pages'] = {};
      for (const [id, p] of Object.entries(w.pages)) {
        if (doomed.has(id)) continue;
        pages[id] = p.childIds.some((c) => doomed.has(c))
          ? { ...p, childIds: p.childIds.filter((c) => !doomed.has(c)) }
          : p;
      }
      const rootIds = w.rootIds.filter((id) => !doomed.has(id));
      let activePageId = w.activePageId;
      if (activePageId && doomed.has(activePageId)) {
        activePageId = rootIds[0] ?? Object.keys(pages)[0] ?? null;
      }
      return { ...w, pages, rootIds, activePageId };
    });
  }, []);

  const updatePage = useCallback((pageId: string, patch: Partial<Page>) => {
    setWs((w) => {
      const page = w.pages[pageId];
      if (!page) return w;
      return {
        ...w,
        pages: {
          ...w.pages,
          [pageId]: { ...page, ...patch, updatedAt: Date.now() },
        },
      };
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setWs((w) => ({ ...w, theme: w.theme === 'light' ? 'dark' : 'light' }));
  }, []);

  const allPages = useMemo(() => Object.values(ws.pages), [ws.pages]);

  return (
    <div className="app">
      {sidebarOpen && (
        <Sidebar
          ws={ws}
          onOpenPage={openPage}
          onCreatePage={createPage}
          onDeletePage={deletePage}
          onOpenSearch={() => setSearchOpen(true)}
          onToggleTheme={toggleTheme}
          onCollapse={() => setSidebarOpen(false)}
        />
      )}
      <div className="main">
        <Topbar
          ws={ws}
          sidebarOpen={sidebarOpen}
          onExpandSidebar={() => setSidebarOpen(true)}
          onOpenPage={openPage}
        />
        {activePage ? (
          <Editor key={activePage.id} page={activePage} onUpdatePage={updatePage} />
        ) : (
          <div className="empty-state">
            <p>No page selected.</p>
            <button className="btn" onClick={() => createPage(null)}>
              Create a page
            </button>
          </div>
        )}
      </div>
      {searchOpen && (
        <SearchModal pages={allPages} onOpenPage={openPage} onClose={() => setSearchOpen(false)} />
      )}
    </div>
  );
}
