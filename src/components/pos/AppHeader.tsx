
"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { usePos } from '@/context/PosContext';
import { Home, PackagePlus, Edit3, BarChart3, ShoppingCart, Tags, Settings } from 'lucide-react';
import { usePathname } from 'next/navigation';
// Removed Sheet imports as settings is now a page

export function AppHeader() {
  const { cart, getActiveSaleName, companyName } = usePos(); // Removed setCompanyName as it's handled on the settings page
  const pathname = usePathname();
  // Removed state and effects related to Sheet (isSettingsOpen, tempCompanyName)

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navLinks = [
    { href: "/", label: "Home", icon: Home },
    { href: "/items/new", label: "Create Item", icon: PackagePlus },
    { href: "/categories/new", label: "Create Category", icon: Tags },
    { href: "/items/edit", label: "Edit Item", icon: Edit3 },
    { href: "/reports/sales", label: "Sale Report", icon: BarChart3 },
    { href: "/settings", label: "Settings", icon: Settings }, // Added Settings page link
  ];

  // Removed handleCompanyNameChange and handleSaveCompanyName

  return (
    <header className="bg-card border-b sticky top-0 z-40 shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-2xl font-headline font-bold text-primary hover:opacity-80 transition-opacity">
          {companyName}
        </Link>
        <nav className="flex items-center space-x-1 sm:space-x-2">
          {navLinks.map(link => {
            // Hide settings link from main nav if it's too long, keep icon button
            if (link.href === "/settings") return null; 
            return (
             <Button key={link.href} variant={pathname === link.href ? "default" : "outline"} size="sm" asChild className="hidden sm:inline-flex">
               <Link href={link.href}>
                 <link.icon className="mr-2 h-4 w-4" />
                 {link.label}
               </Link>
             </Button>
            )
          })}
          {/* Mobile-friendly nav links using icons only */}
          {navLinks.map(link => (
             <Button key={`${link.href}-mobile`} variant={pathname === link.href ? "default" : "ghost"} size="icon" asChild className="sm:hidden">
               <Link href={link.href} aria-label={link.label}>
                 <link.icon className="h-5 w-5" />
               </Link>
             </Button>
          ))}
          
           {pathname !== '/payment' && (
            <Button variant="ghost" size="sm" asChild className="relative">
              <Link href="/payment">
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
           {/* Settings button is now a link, combined with mobile icon logic above */}
           {/* The navLinks mapping already creates the settings icon button for mobile and desktop (if visible) */}
        </nav>
      </div>
    </header>
  );
}
