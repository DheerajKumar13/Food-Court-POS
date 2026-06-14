
"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { usePos } from '@/context/PosContext';
import { Home, Boxes, BarChart3, ShoppingCart, Settings, ClipboardList, LogOut } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { CurrentTime } from './CurrentTime';

interface AppHeaderProps {
  className?: string;
}

export function AppHeader({ className }: AppHeaderProps) {
  const { cart, getActiveSaleName, companyName, logout } = usePos();
  const pathname = usePathname();
  const router = useRouter();

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const navLinks = [
    { href: "/", label: "Home", icon: Home },
    { href: "/inventory", label: "Inventory", icon: Boxes },
    { href: "/reports/sales", label: "Sale Report", icon: BarChart3 },
    { href: "/reports/needed-goods", label: "Needed Goods", icon: ClipboardList },
  ];

  return (
    <header className={cn("bg-card border-b sticky top-0 z-40 shadow-sm", className)}>
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="text-2xl font-headline font-bold text-primary hover:opacity-80 transition-opacity">
            {companyName}
          </Link>
          <div className="hidden lg:block">
            <CurrentTime />
          </div>
        </div>
        
        <nav className="flex items-center space-x-1 sm:space-x-2">
          {navLinks.map(link => (
             <Button key={link.href} variant={pathname === link.href ? "default" : "outline"} size="sm" asChild className="hidden xl:inline-flex">
               <Link href={link.href}>
                 <link.icon className="mr-2 h-4 w-4" />
                 {link.label}
               </Link>
             </Button>
            )
          )}
          {navLinks.map(link => (
             <Button key={`${link.href}-mobile`} variant={pathname === link.href ? "default" : "ghost"} size="icon" asChild className="xl:hidden">
               <Link href={link.href} aria-label={link.label}>
                 <link.icon className="h-5 w-5" />
               </Link>
             </Button>
          ))}
          
           {pathname !== '/payment' && (
            <Button variant="ghost" size="icon" asChild className="relative ml-2">
              <Link href="/payment" aria-label={`View Cart for Order ${getActiveSaleName()}`}>
                <ShoppingCart className="h-5 w-5 text-primary" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {cartItemCount}
                  </span>
                )}
                 <span className="sr-only">View Cart (Order {getActiveSaleName()}) and Checkout</span>
              </Link>
            </Button>
          )}
          <Button variant="ghost" size="icon" asChild className="ml-1">
            <Link href="/settings" aria-label="Application Settings">
              <Settings className="h-5 w-5 text-primary" />
            </Link>
          </Button>

          <Button variant="ghost" size="icon" onClick={handleLogout} className="ml-1 text-destructive hover:text-destructive hover:bg-destructive/10">
            <LogOut className="h-5 w-5" />
            <span className="sr-only">Logout</span>
          </Button>
        </nav>
      </div>
      {/* Mobile Time View */}
      <div className="lg:hidden flex justify-center pb-1 border-t border-border/50 pt-1 bg-muted/5">
        <CurrentTime />
      </div>
    </header>
  );
}
