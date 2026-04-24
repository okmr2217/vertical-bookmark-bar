import { useBookmarks } from '../hooks/useBookmarks';
import { BookmarkItem } from './BookmarkItem';
import { FolderItem } from './FolderItem';

export function BookmarkBar() {
  const tree = useBookmarks();

  const bookmarks = tree.filter((n) => n.url);
  const folders = tree.filter((n) => !n.url);

  return (
    <div className="flex flex-col items-center gap-1 py-2 w-12 min-w-12">
      {bookmarks.map((b) => (
        <BookmarkItem key={b.id} node={b} />
      ))}
      {bookmarks.length > 0 && folders.length > 0 && (
        <hr className="w-8 border-border opacity-30 my-1" />
      )}
      {folders.map((f) => (
        <FolderItem key={f.id} node={f} />
      ))}
    </div>
  );
}
