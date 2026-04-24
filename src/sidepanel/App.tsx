import { TooltipProvider } from '@/components/ui/tooltip';
import { BookmarkBar } from './components/BookmarkBar';

export function App() {
  return (
    <TooltipProvider delayDuration={300}>
      <BookmarkBar />
    </TooltipProvider>
  );
}
