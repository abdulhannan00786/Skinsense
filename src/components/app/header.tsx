import { Sparkles, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Header() {
  return (
    <header className="bg-card/80 backdrop-blur-sm border-b sticky top-0 z-10">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-lg border border-primary/20">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-2xl font-bold font-headline text-foreground tracking-tight">
              SkinAI
            </h1>
          </div>
          <Button variant="outline">
            <LogIn className="h-4 w-4 mr-2" />
            Sign Up / Log In
          </Button>
        </div>
      </div>
    </header>
  );
}
