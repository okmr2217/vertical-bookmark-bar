interface FolderItemProps {
  node: chrome.bookmarks.BookmarkTreeNode;
}

export function FolderItem({ node }: FolderItemProps) {
  const firstChar = [...(node.title || '?')][0];

  return (
    <button
      title={node.title}
      className="w-10 h-10 flex items-center justify-center rounded-md bg-muted hover:bg-accent text-base font-medium transition-colors"
    >
      {firstChar}
    </button>
  );
}
