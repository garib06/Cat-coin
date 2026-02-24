'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Coins, LogOut } from 'lucide-react';
import Link from 'next/link';

export function Navigation() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <div className="bg-primary/10 p-2 rounded-xl">
            <Coins className="w-6 h-6 text-primary" />
          </div>
          <span className="font-bold text-xl tracking-tight text-foreground">Cat Coin</span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
            Dashboard
          </Link>
          <Link href="/send" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
            Send Coins
          </Link>
          <Link href="/transactions" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
            History
          </Link>
          {user?.isAdmin && (
            <Link href="/admin" className="text-sm font-semibold text-primary/80 hover:text-primary transition-colors">
              Admin Panel
            </Link>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Account</span>
            <span className="text-sm font-semibold text-foreground">
              {user?.name || user?.email?.split('@')[0]}
            </span>
          </div>
          <Button
            onClick={handleLogout}
            variant="ghost"
            size="sm"
            className="hover:bg-destructive/10 hover:text-destructive text-muted-foreground transition-all rounded-full px-4"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </nav>
  );
}
