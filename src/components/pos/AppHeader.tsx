
"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { usePos } from '@/context/PosContext';
import { Home, PackagePlus, Edit3, BarChart3, ShoppingCart, Tags, PlusCircle, ListChecks, Trash2, Edit } from 'lucide-react';
import { usePathname } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from '@/components/ui/input';
import { useState } from 'react';

export function AppHeader() {
  const { cart, startNewSale, pendingSales, activeSaleId, switchToSale, deletePendingSale, getActiveSaleName, renamePendingSale } = usePos();
  const pathname = usePathname();
  const [saleToRename, setSaleToRename] = useState<{ id: string, currentName: string } | null>(null);
  const [newSaleNameInput, setNewSaleNameInput] = useState('');
  const [saleToDelete, setSaleToDelete] = useState<string | null>(null);


  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navLinks = [
    { href: "/", label: "Home", icon: Home },
    { href: "/items/new", label: "Create Item", icon: PackagePlus },
    { href: "/categories/new", label: "Create Category", icon: Tags },
    { href: "/items/edit", label: "Edit Item", icon: Edit3 },
    { href: "/reports/sales", label: "Sale Report", icon: BarChart3 },
  ];

  const handleRenameSale = () => {
    if (saleToRename && newSaleNameInput.trim()) {
      renamePendingSale(saleToRename.id, newSaleNameInput.trim());
      setSaleToRename(null);
      setNewSaleNameInput('');
    }
  };

  const handleDeleteConfirmed = () => {
    if (saleToDelete) {
      deletePendingSale(saleToDelete);
      setSaleToDelete(null);
    }
  };

  return (
    <header className="bg-card border-b sticky top-0 z-40 shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-2xl font-headline font-bold text-primary hover:opacity-80 transition-opacity">
          LorvenPOS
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

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="min-w-[100px] max-w-[150px] truncate">
                <ListChecks className="mr-2 h-4 w-4" />
                <span className="truncate" title={getActiveSaleName()}>{getActiveSaleName()}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel>Pending Sales</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup className="max-h-60 overflow-y-auto">
                {pendingSales.map((sale) => (
                  <DropdownMenuItem 
                    key={sale.id} 
                    onClick={() => switchToSale(sale.id)}
                    className={`flex justify-between items-center ${sale.id === activeSaleId ? 'bg-accent text-accent-foreground' : ''}`}
                  >
                    <span className="truncate flex-grow" title={sale.name}>{sale.name} ({sale.items.length} items)</span>
                    <div className="flex items-center shrink-0">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6" 
                        onClick={(e) => { e.stopPropagation(); setSaleToRename({ id: sale.id, currentName: sale.name }); setNewSaleNameInput(sale.name); }}
                        aria-label={`Rename ${sale.name}`}
                        disabled={pendingSales.length <= 1 && sale.id === activeSaleId && sale.items.length === 0} // Prevent renaming the only empty sale
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6 text-destructive hover:text-destructive" 
                            onClick={(e) => { e.stopPropagation(); if (pendingSales.length > 1) setSaleToDelete(sale.id);}}
                            disabled={pendingSales.length <= 1}
                            aria-label={`Delete ${sale.name}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </AlertDialogTrigger>
                        {saleToDelete === sale.id && (
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Confirm Delete</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to discard "{sale.name}"? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel onClick={(e) => {e.stopPropagation(); setSaleToDelete(null);}}>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={(e) => {e.stopPropagation(); handleDeleteConfirmed();}} className="bg-destructive hover:bg-destructive/90">
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        )}
                      </AlertDialog>
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
               <DropdownMenuSeparator />
                <DropdownMenuItem onClick={startNewSale}>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Start New Sale
                </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
           {pathname !== '/payment' && (
            <Button variant="ghost" size="sm" asChild className="relative">
              <Link href="/payment">
                <ShoppingCart className="h-5 w-5 text-primary" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {cartItemCount}
                  </span>
                )}
                 <span className="sr-only">View Cart and Checkout</span>
              </Link>
            </Button>
          )}
        </nav>
      </div>

      {/* Rename Sale Dialog (Modal) */}
      {saleToRename && (
         <AlertDialog open={!!saleToRename} onOpenChange={() => { setSaleToRename(null); setNewSaleNameInput(''); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Rename Sale</AlertDialogTitle>
              <AlertDialogDescription>
                Enter a new name for "{saleToRename.currentName}".
              </AlertDialogDescription>
            </AlertDialogHeader>
            <Input 
              value={newSaleNameInput}
              onChange={(e) => setNewSaleNameInput(e.target.value)}
              placeholder="New sale name"
              className="my-4"
              onKeyDown={(e) => { if (e.key === 'Enter') handleRenameSale();}}
            />
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleRenameSale}>Save Name</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </header>
  );
}
