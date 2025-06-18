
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
import { Plus, X, Edit2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function SalesTabBar() {
  const {
    pendingSales,
    activeSaleId,
    startNewSale,
    switchToSale,
    deletePendingSale,
    renamePendingSale,
  } = usePos();

  const [saleToRename, setSaleToRename] = useState<{ id: string, currentName: string } | null>(null);
  const [newSaleNameInput, setNewSaleNameInput] = useState('');
  const [saleToDelete, setSaleToDelete] = useState<string | null>(null);

  const handleRenameSaleSubmit = () => {
    if (saleToRename && newSaleNameInput.trim()) {
      renamePendingSale(saleToRename.id, newSaleNameInput.trim());
      setSaleToRename(null);
      setNewSaleNameInput('');
    }
  };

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
              {sale.name}
            </Button>
            
            {/* Edit Button */}
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "h-8 w-8 opacity-60 group-hover:opacity-100",
                 sale.id === activeSaleId ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
              onClick={() => { setSaleToRename({ id: sale.id, currentName: sale.name }); setNewSaleNameInput(sale.name); }}
              disabled={pendingSales.length <= 1 && sale.id === activeSaleId && sale.items.length === 0 && !pendingSales.some(s => s.id !== sale.id)} // More specific disable condition for single empty tab
              aria-label={`Rename sale ${sale.name}`}
            >
              <Edit2 className="h-3 w-3" />
            </Button>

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
                  aria-label={`Delete sale ${sale.name}`}
                >
                  <X className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              {saleToDelete === sale.id && (
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Confirm Delete Sale</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to discard "{sale.name}"? This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel onClick={(e) => {e.stopPropagation(); setSaleToDelete(null);}}>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={(e) => {e.stopPropagation(); handleDeleteSaleSubmit();}} className="bg-destructive hover:bg-destructive/90">
                      Delete Sale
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
          aria-label="Start new sale"
        >
          <Plus className="h-5 w-5" />
        </Button>
      </div>

      {/* Rename Sale Dialog */}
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
            onKeyDown={(e) => { if (e.key === 'Enter') handleRenameSaleSubmit();}}
          />
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRenameSaleSubmit}>Save Name</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      )}
    </div>
  );
}
