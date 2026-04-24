import { getFaviconUrl } from '../lib/favicon';

interface FolderPopoutProps {
  node: chrome.bookmarks.BookmarkTreeNode;
}

export function FolderPopout({ node }: FolderPopoutProps) {
  const children = node.children ?? [];

  const handleClick = (url: string, e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey || e.button === 1) {
      chrome.tabs.create({ url });
    } else {
      chrome.tabs.update({ url });
    }
  };

  if (children.length === 0) {
    return <p className="px-2 py-1.5 text-sm text-muted-foreground">空のフォルダ</p>;
  }

  return (
    <div className="flex flex-col gap-0.5">
      {children.map((child) => {
        if (child.url) {
          return (
            <button
              key={child.id}
              onClick={(e) => handleClick(child.url!, e)}
              onAuxClick={(e) => handleClick(child.url!, e)}
              className="flex items-center gap-2 px-2 py-1.5 rounded-sm hover:bg-accent text-sm w-full text-left transition-colors"
            >
              <img src={getFaviconUrl(child.url)} alt="" className="w-4 h-4 shrink-0" />
              <span className="truncate">{child.title || child.url}</span>
            </button>
          );
        }
        return (
          <div
            key={child.id}
            className="flex items-center gap-2 px-2 py-1.5 rounded-sm text-sm text-muted-foreground"
          >
            <span className="w-4 h-4 flex items-center justify-center text-xs shrink-0 font-medium">
              {[...(child.title || '?')][0]}
            </span>
            <span className="truncate">{child.title}</span>
          </div>
        );
      })}
    </div>
  );
}
