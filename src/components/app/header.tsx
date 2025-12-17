import { Sparkles, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Screen } from '@/app/page';

interface HeaderProps {
  onNavigate: (screen: Screen) => void;
}

export function Header({ onNavigate }: HeaderProps) {
  return (
    <header className="bg-card/80 backdrop-blur-sm border-b sticky top-0 z-10">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <button onClick={() => onNavigate('form')} className="flex items-center gap-3 group">
            <div className="bg-primary/10 p-2 rounded-lg border border-primary/20 group-hover:bg-primary/20 transition-colors">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-2xl font-bold font-headline text-foreground tracking-tight">
              AuraScan
            </h1>
          </button>
          <Button variant="ghost" size="icon" onClick={() => onNavigate('profile')}>
            <User className="h-5 w-5" />
            <span className="sr-only">Profile</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
