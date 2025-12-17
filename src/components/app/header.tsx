import { Sparkles, User as UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Screen, User } from '@/app/page';

interface HeaderProps {
  onNavigate: (screen: Screen) => void;
  user: User | null;
}

export function Header({ onNavigate, user }: HeaderProps) {
  const getInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`;
    }
    return names[0][0];
  };

  return (
    <header className="bg-card/80 backdrop-blur-sm border-b sticky top-0 z-10">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <button onClick={() => onNavigate('form')} className="flex items-center gap-3 group">
            <div className="bg-primary/10 p-2 rounded-lg border border-primary/20 group-hover:bg-primary/20 transition-colors">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-2xl font-bold font-headline text-foreground tracking-tight">
              SkinSense
            </h1>
          </button>
          <Button variant="ghost" size="icon" onClick={() => onNavigate('profile')}>
            {user ? (
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.profilePicture || ''} alt={user.name} />
                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
              </Avatar>
            ) : (
              <UserIcon className="h-5 w-5" />
            )}
            <span className="sr-only">Profile</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
