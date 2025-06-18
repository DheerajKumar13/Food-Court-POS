
"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { usePos } from '@/context/PosContext';
import { Home, PackagePlus, Edit3, BarChart3, ShoppingCart, Tags, Settings } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter, SheetTrigger } from '@/components/ui/sheet'; // Added SheetTrigger
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState, useEffect } from 'react';


export function AppHeader() {
  const { cart, getActiveSaleName, companyName, setCompanyName } = usePos();
  const pathname = usePathname();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [tempCompanyName, setTempCompanyName] = useState(companyName);

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navLinks = [
    { href: "/", label: "Home", icon: Home },
    { href: "/items/new", label: "Create Item", icon: PackagePlus },
    { href: "/categories/new", label: "Create Category", icon: Tags },
    { href: "/items/edit", label: "Edit Item", icon: Edit3 },
    { href: "/reports/sales", label: "Sale Report", icon: BarChart3 },
  ];

  const handleCompanyNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTempCompanyName(e.target.value);
  };

  const handleSaveCompanyName = () => {
    setCompanyName(tempCompanyName);
    // setIsSettingsOpen(false); // Sheet might close itself, or you can control it
  };
  
  // Update tempCompanyName if companyName from context changes (e.g. due to another tab)
  // This is important if the Sheet is not modal and the context could change while it's open.
  // However, for a simple settings sheet, usually it's modal or closes on save.
  // If Sheet's onOpenChange updates isSettingsOpen, we might need to sync tempCompanyName when sheet opens.
  // For simplicity now, we assume save/close flow.

  useEffect(() => {
    if (isSettingsOpen) {
      setTempCompanyName(companyName);
    }
  }, [isSettingsOpen, companyName]);


  return (
    <header className="bg-card border-b sticky top-0 z-40 shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-2xl font-headline font-bold text-primary hover:opacity-80 transition-opacity">
          {companyName}
        </Link>
        <nav className="flex items-center space-x-1 sm:space-x-2">
          {navLinks.map(link => (
             <Button key={link.href} variant={pathname === link.href ? "default" : "outline"} size="sm" asChild className="hidden sm:inline-flex">
               <Link href={link.href}>
                 <link.icon className="mr-2 h-4 w-4" />
                 {link.label}
               </Link>
             </Button>
          ))}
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
           <Sheet open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Settings" className="relative">
                <Settings className="h-5 w-5 text-primary" />
                <span className="sr-only">Settings</span>
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Application Settings</SheetTitle>
                <SheetDescription>
                  Manage your application preferences here. Changes are saved automatically.
                </SheetDescription>
              </SheetHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="company-name-input" className="text-right col-span-1">
                    Company Name
                  </Label>
                  <Input
                    id="company-name-input"
                    value={tempCompanyName}
                    onChange={handleCompanyNameChange}
                    onBlur={handleSaveCompanyName} // Save when input loses focus
                    className="col-span-3"
                    placeholder="Your Company LLC"
                  />
                </div>
              </div>
              <SheetFooter>
                {/* <Button onClick={handleSaveCompanyName}>Save Changes</Button> */}
                 <p className="text-xs text-muted-foreground">
                    Changes to company name are saved when you click away or close this panel.
                  </p>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </nav>
      </div>
    </header>
  );
}
