
"use client";

import { useState } from 'react';
import { usePos } from '@/context/PosContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { Plus, X } from 'lucide-react'; // Removed Edit2
import { cn } from '@/lib/utils';

export function SalesTabBar() {
  const {
    pendingSales,
    activeSaleId,
    startNewSale,
    switchToSale,
    deletePendingSale,
    // renamePendingSale, // renamePendingSale is still in context if needed elsewhere
  } = usePos();

  // Removed state for renaming: saleToRename, newSaleNameInput
  const [saleToDelete, setSaleToDelete] = useState<string | null>(null);

  // Removed handleRenameSaleSubmit

  const handleDeleteSaleSubmit = () => {
    if (saleToDelete) {
      deletePendingSale(saleToDelete);
      setSaleToDelete(null);
    }
  };

  return (
    <div className="container mx-auto px-4 py-2 border-b bg-card sticky top-16 z-30">
      <div className="flex items-center space-x-1 overflow-x-auto pb-1">
        {pendingSales.map((sale) => (
          <div
            key={sale.id}
            className={cn(
              "flex items-center rounded-t-md border border-b-0 transition-colors group",
              sale.id === activeSaleId
                ? "bg-background border-primary shadow-sm" 
                : "bg-muted hover:bg-muted/80 border-transparent"
            )}
          >
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "h-10 px-3 rounded-none rounded-tl-md text-sm font-medium min-w-[100px] max-w-[180px] justify-start truncate",
                sale.id === activeSaleId ? "text-primary" : "text-muted-foreground",
                "hover:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0" 
              )}
              onClick={() => switchToSale(sale.id)}
              title={sale.name}
            >
              {sale.name} {/* This will now display "Order X" */}
            </Button>
            
            {/* Edit Button and AlertDialog for rename REMOVED */}

            {/* Close Button */}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className={cn(
                    "h-8 w-8 opacity-60 group-hover:opacity-100 rounded-tr-md",
                    sale.id === activeSaleId ? "text-destructive hover:text-destructive/80" : "text-muted-foreground hover:text-destructive"
                  )}
                  onClick={(e) => { e.stopPropagation(); if (pendingSales.length > 1) setSaleToDelete(sale.id);}}
                  disabled={pendingSales.length <= 1}
                  aria-label={`Delete order ${sale.name}`}
                >
                  <X className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              {saleToDelete === sale.id && (
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirm Delete Order</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to discard "{sale.name}"? This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel onClick={(e) => {e.stopPropagation(); setSaleToDelete(null);}}>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={(e) => {e.stopPropagation(); handleDeleteSaleSubmit();}} className="bg-destructive hover:bg-destructive/90">
                      Delete Order
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              )}
            </AlertDialog>
          </div>
        ))}
        <Button
          variant="outline"
          size="sm"
          className="h-10 w-10 p-0 flex-shrink-0 border-dashed hover:border-primary"
          onClick={startNewSale}
          aria-label="Start new order"
        >
          <Plus className="h-5 w-5" />
        </Button>
      </div>

      {/* Rename Sale Dialog REMOVED */}
    </div>
  );
}

