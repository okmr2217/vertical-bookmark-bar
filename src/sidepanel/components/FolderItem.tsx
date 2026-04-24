import { useState } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { FolderPopout } from './FolderPopout';

interface FolderItemProps {
  node: chrome.bookmarks.BookmarkTreeNode;
}

export function FolderItem({ node }: FolderItemProps) {
  const [open, setOpen] = useState(false);
  const firstChar = [...(node.title || '?')][0];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <button className="w-10 h-10 flex items-center justify-center rounded-md bg-muted hover:bg-accent text-base font-medium transition-colors">
              {firstChar}
            </button>
          </PopoverTrigger>
        </TooltipTrigger>
        {!open && <TooltipContent side="right">{node.title}</TooltipContent>}
      </Tooltip>
      <PopoverContent side="right" align="start" className="w-60 p-1">
        <FolderPopout node={node} />
      </PopoverContent>
    </Popover>
  );
}
