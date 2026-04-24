import { useEffect, useState } from 'react';

export function useBookmarks(): chrome.bookmarks.BookmarkTreeNode[] {
  const [tree, setTree] = useState<chrome.bookmarks.BookmarkTreeNode[]>([]);

  useEffect(() => {
    const load = async () => {
      const nodes = await chrome.bookmarks.getTree();
      const bookmarksBar = nodes[0]?.children?.find((n) => n.id === '1');
      setTree(bookmarksBar?.children ?? []);
    };
    load();

    const handlers = ['onCreated', 'onRemoved', 'onChanged', 'onMoved'] as const;
    handlers.forEach((h) => chrome.bookmarks[h].addListener(load));
    return () => {
      handlers.forEach((h) => chrome.bookmarks[h].removeListener(load));
    };
  }, []);

  return tree;
}
