
"use client";

import { useState, useMemo } from 'react';
import { AppHeader } from '@/components/pos/AppHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { usePos } from '@/context/PosContext';
import { Edit3, HardHat, PackageSearch, PlusCircle, List, Search as SearchIcon, Trash2, CheckSquare, XSquare } from 'lucide-react';
import Link from 'next/link';
import { Separator } from '@/components/ui/separator';
import { useToast } from "@/hooks/use-toast";
import type { Item } from '@/types';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function EditItemListPage() {
  const { items, formatCurrency, deleteItemFromContext } = usePos();
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  const [itemToDelete, setItemToDelete] = useState<Item | null>(null);
  const [isSelectModeActive, setIsSelectModeActive] = useState(false);
  const [selectedItemIds, setSelectedItemIds] = useState<Set<string>>(new Set());
  const [isBulkDeleteConfirmOpen, setIsBulkDeleteConfirmOpen] = useState(false);

  const filteredItems = useMemo(() => items.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.itemCode && item.itemCode.toLowerCase().includes(searchTerm.toLowerCase()))
  ), [items, searchTerm]);

  const handleToggleSelectMode = () => {
    setIsSelectModeActive(!isSelectModeActive);
    if (isSelectModeActive) { 
      setSelectedItemIds(new Set());
    }
  };

  const handleItemSelectionChange = (itemId: string, checked: boolean) => {
    setSelectedItemIds(prevSelectedIds => {
      const newSelectedIds = new Set(prevSelectedIds);
      if (checked) newSelectedIds.add(itemId);
      else newSelectedIds.delete(itemId);
      return newSelectedIds;
    });
  };

  const handleSelectAllFiltered = (checked: boolean) => {
    if (checked) {
      const idsToSelect = new Set(filteredItems.map(item => item.id));
      setSelectedItemIds(idsToSelect);
    } else {
      setSelectedItemIds(new Set());
    }
  };
  
  const isAllFilteredSelected = useMemo(() => {
    if (filteredItems.length === 0) return false;
    return filteredItems.every(item => selectedItemIds.has(item.id));
  }, [filteredItems, selectedItemIds]);

  const handleBulkDelete = () => {
    selectedItemIds.forEach(id => deleteItemFromContext(id));
    toast({
      title: "Items Deleted",
      description: `${selectedItemIds.size} item(s) have been deleted.`,
    });
    setSelectedItemIds(new Set());
    setIsSelectModeActive(false);
    setIsBulkDeleteConfirmOpen(false);
  };

  const handleDeleteItemConfirm = () => {
    if (itemToDelete) {
      deleteItemFromContext(itemToDelete.id);
      toast({ title: "Item Deleted", description: `Item "${itemToDelete.name}" has been deleted.` });
      setItemToDelete(null);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <Card className="shadow-xl">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle className="text-2xl font-headline text-primary flex items-center">
                  <List className="mr-2 h-6 w-6" />
                  Manage Inventory
                </CardTitle>
                <CardDescription>
                  View, search, and manage your product catalog.
                </CardDescription>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                {isSelectModeActive && selectedItemIds.size > 0 && (
                  <AlertDialog open={isBulkDeleteConfirmOpen} onOpenChange={setIsBulkDeleteConfirmOpen}>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" className="w-full sm:w-auto">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete Selected ({selectedItemIds.size})
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Confirm Bulk Deletion</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete {selectedItemIds.size} selected item(s)? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleBulkDelete} className="bg-destructive hover:bg-destructive/90">
                          Delete Selected
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
                <Button onClick={handleToggleSelectMode} variant={isSelectModeActive ? "secondary" : "outline"} className="w-full sm:w-auto">
                  {isSelectModeActive ? <XSquare className="mr-2 h-4 w-4" /> : <CheckSquare className="mr-2 h-4 w-4" />}
                  {isSelectModeActive ? 'Cancel Selection' : 'Select Items'}
                </Button>
                <Button asChild className="w-full sm:w-auto">
                  <Link href="/items/new">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add New Item
                  </Link>
                </Button>
              </div>
            </div>
            <div className="mt-6 relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search items by name or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full"
                disabled={isSelectModeActive}
              />
            </div>
          </CardHeader>
          <CardContent>
            {isSelectModeActive && filteredItems.length > 0 && (
              <div className="flex items-center py-2 px-4 border-b bg-muted/20 rounded-t-lg mb-3">
                <Checkbox
                  id="select-all-filtered"
                  checked={isAllFilteredSelected}
                  onCheckedChange={(checked) => handleSelectAllFiltered(Boolean(checked))}
                  className="mr-3"
                />
                <label htmlFor="select-all-filtered" className="text-sm font-medium cursor-pointer">
                  {isAllFilteredSelected ? 'Deselect All' : 'Select All'} ({filteredItems.length} items)
                </label>
              </div>
            )}
            {items.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <HardHat className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p className="text-lg font-semibold">No items in inventory yet.</p>
                <p>Go to the "Create Item" tab to add your first product.</p>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <PackageSearch className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p className="text-lg font-semibold">No items match your search.</p>
              </div>
            ) : (
              <ScrollArea className="h-[calc(100vh-380px)]">
                <ul className="space-y-3">
                  {filteredItems.map((item, index) => (
                    <li key={item.id}>
                      <div className="flex items-center justify-between p-4 bg-muted/20 rounded-lg hover:shadow-md transition-shadow">
                        <div className="flex items-center space-x-4 flex-grow min-w-0">
                          {isSelectModeActive && (
                            <Checkbox
                              checked={selectedItemIds.has(item.id)}
                              onCheckedChange={(checked) => handleItemSelectionChange(item.id, Boolean(checked))}
                              className="mr-2"
                            />
                          )}
                          <div className="flex-grow min-w-0">
                            <h4 className="font-semibold text-lg truncate">{item.name}</h4>
                            <p className="text-sm text-muted-foreground font-code">{item.itemCode || 'No Code'}</p>
                            <p className="text-md font-semibold text-primary">{formatCurrency(item.price)}</p>
                          </div>
                        </div>
                        {!isSelectModeActive && (
                          <div className="flex items-center space-x-2">
                            <Button variant="ghost" size="icon" asChild>
                              <Link href={`/items/edit/${item.id}`} aria-label={`Edit ${item.name}`}>
                                <Edit3 className="h-5 w-5 text-primary" />
                              </Link>
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" onClick={() => setItemToDelete(item)}>
                                  <Trash2 className="h-5 w-5 text-destructive" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete "<strong>{item.name}</strong>"?
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel onClick={() => setItemToDelete(null)}>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={handleDeleteItemConfirm} className="bg-destructive">
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        )}
                      </div>
                      {index < filteredItems.length - 1 && <Separator className="my-3" />}
                    </li>
                  ))}
                </ul>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
