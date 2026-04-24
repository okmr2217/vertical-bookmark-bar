import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { getFaviconUrl } from '../lib/favicon';

interface BookmarkItemProps {
  node: chrome.bookmarks.BookmarkTreeNode;
}

export function BookmarkItem({ node }: BookmarkItemProps) {
  const handleClick = (e: React.MouseEvent) => {
    if (!node.url) return;
    if (e.ctrlKey || e.metaKey || e.button === 1) {
      chrome.tabs.create({ url: node.url });
    } else {
      chrome.tabs.update({ url: node.url });
    }
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={handleClick}
          onAuxClick={handleClick}
          className="w-10 h-10 flex items-center justify-center rounded-md hover:bg-accent transition-colors"
        >
          <img src={getFaviconUrl(node.url!)} alt="" className="w-6 h-6" />
        </button>
      </TooltipTrigger>
      <TooltipContent side="right">{node.title || node.url}</TooltipContent>
    </Tooltip>
  );
}
