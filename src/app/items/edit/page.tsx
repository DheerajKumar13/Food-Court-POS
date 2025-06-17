
"use client";

import { useState, useRef, useMemo } from 'react';
import { AppHeader } from '@/components/pos/AppHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { usePos } from '@/context/PosContext';
import { Edit3, HardHat, PackageSearch, PlusCircle, List, Search as SearchIcon, UploadCloud, FileSpreadsheet, AlertTriangle, CheckCircle, XCircle, Trash2, CheckSquare, XSquare } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';
import Papa from 'papaparse';
import { useToast } from "@/hooks/use-toast";
import type { Item, Category } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';


interface PreviewItem {
  id: string; 
  name: string;
  categoryId: string;
  categoryName?: string;
  price: string; 
  itemCode?: string;
  isValid: boolean;
  parsedPrice?: number;
  validationMessages: string[];
  originalRowData: any;
}


export default function EditItemListPage() {
  const { items, formatCurrency, categories, addItemToContext, deleteItemFromContext } = usePos();
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [itemsToPreview, setItemsToPreview] = useState<PreviewItem[]>([]);
  const [isPreviewDialogOpen, setIsPreviewDialogOpen] = useState(false);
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
    if (isSelectModeActive) { // if turning OFF select mode
      setSelectedItemIds(new Set());
    }
  };

  const handleItemSelectionChange = (itemId: string, checked: boolean) => {
    setSelectedItemIds(prevSelectedIds => {
      const newSelectedIds = new Set(prevSelectedIds);
      if (checked) {
        newSelectedIds.add(itemId);
      } else {
        newSelectedIds.delete(itemId);
      }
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


  const handleDownloadSampleTemplate = () => {
    const csvHeader = "name,category_id,price,item_code\n";
    const csvExample1 = `"Super Laptop Pro","${categories.length > 0 ? categories[0].id : 'cat1'}",1299.99,"ELEC-LP-001"\n`;
    const csvExample2 = `"Organic Cotton T-Shirt","${categories.length > 1 ? categories[1].id : 'cat2'}",24.99,"APRL-TS-001"\n`;
    const comments = `# Item Import Template\n# Required columns: name, category_id, price. item_code is optional.\n# Ensure category_id matches an existing Category ID in your system (e.g., ${categories.map(c => c.id).join(' or ')}).\n# Price should be a number.\n# Example:\n`;
    
    const csvContent = comments + csvHeader + csvExample1 + csvExample2;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", "item_import_template.csv");
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const resetFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      resetFileInput();
      return;
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const previewList: PreviewItem[] = [];
        results.data.forEach((row: any, index: number) => {
          const { name, category_id, price, item_code } = row;
          const validationMessages: string[] = [];
          let isValid = true;
          let parsedPrice: number | undefined = undefined;
          let categoryName: string | undefined = undefined;

          if (!name || String(name).trim() === "") {
            validationMessages.push("Name is missing.");
            isValid = false;
          }
          if (!category_id || String(category_id).trim() === "") {
            validationMessages.push("Category ID is missing.");
            isValid = false;
          } else {
            const categoryExists = categories.find(cat => cat.id === String(category_id).trim());
            if (!categoryExists) {
              validationMessages.push(`Category ID "${category_id}" not found.`);
              isValid = false; 
            } else {
              categoryName = categoryExists.name;
            }
          }
          
          if (price === undefined || price === null || String(price).trim() === "") {
             validationMessages.push("Price is missing.");
             isValid = false;
          } else {
            parsedPrice = parseFloat(String(price));
            if (isNaN(parsedPrice) || parsedPrice < 0) {
              validationMessages.push(`Invalid price: "${price}". Must be a non-negative number.`);
              isValid = false;
              parsedPrice = undefined; 
            }
          }

          previewList.push({
            id: `preview-${uuidv4()}`,
            name: String(name || "").trim(),
            categoryId: String(category_id || "").trim(),
            categoryName: categoryName,
            price: String(price || "").trim(),
            itemCode: item_code ? String(item_code).trim() : undefined,
            isValid: isValid,
            parsedPrice: parsedPrice,
            validationMessages: validationMessages,
            originalRowData: row,
          });
        });
        
        if (previewList.length === 0) {
            toast({
                title: "Empty or Invalid File",
                description: "The selected file was empty or contained no valid data rows to preview.",
            });
            resetFileInput();
            return;
        }

        setItemsToPreview(previewList);
        setIsPreviewDialogOpen(true);
      },
      error: (error) => {
        toast({
          variant: "destructive",
          title: "Import Error",
          description: `Failed to parse CSV: ${error.message}`,
        });
        resetFileInput();
      }
    });
  };

  const handleConfirmImport = () => {
    let importedCount = 0;
    let skippedCount = 0;

    itemsToPreview.forEach(previewItem => {
      if (previewItem.isValid && previewItem.parsedPrice !== undefined) {
        const newItem: Item = {
          id: uuidv4(),
          name: previewItem.name,
          category: previewItem.categoryId,
          price: previewItem.parsedPrice,
          itemCode: previewItem.itemCode,
        };
        addItemToContext(newItem); 
        importedCount++;
      } else {
        skippedCount++;
      }
    });

    if (importedCount > 0) {
      toast({
        title: "Import Successful",
        description: `${importedCount} item(s) imported.`,
      });
    }
    if (skippedCount > 0) {
      toast({
        variant: "destructive",
        title: "Import Notice",
        description: `${skippedCount} item(s) from the preview were skipped due to issues.`,
      });
    }
     if (importedCount === 0 && itemsToPreview.length > 0) {
       toast({
        title: "Import Notice",
        description: "No items were imported. All previewed items had issues or were invalid.",
      });
    }

    setIsPreviewDialogOpen(false);
    setItemsToPreview([]);
    resetFileInput();
  };

  const handleCancelImport = () => {
    setIsPreviewDialogOpen(false);
    setItemsToPreview([]);
    resetFileInput();
    toast({
      title: "Import Cancelled",
      description: "The item import process was cancelled.",
    });
  };

  const handleDeleteItemConfirm = () => {
    if (itemToDelete) {
      deleteItemFromContext(itemToDelete.id);
      toast({
        title: "Item Deleted",
        description: `Item "${itemToDelete.name}" has been deleted.`,
      });
      setItemToDelete(null);
    }
  };

  const validItemsForImportCount = itemsToPreview.filter(item => item.isValid).length;
  const itemsWithIssuesCount = itemsToPreview.length - validItemsForImportCount;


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
                  Manage Items
                </CardTitle>
                <CardDescription>
                  View, search, and manage your product inventory.
                </CardDescription>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                {!isSelectModeActive ? (
                  <>
                    <Button onClick={handleImportClick} variant="outline" className="w-full sm:w-auto">
                      <UploadCloud className="mr-2 h-4 w-4" />
                      Import Items
                    </Button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept=".csv"
                      style={{ display: 'none' }}
                      onChange={handleFileSelected}
                    />
                    <Button onClick={handleDownloadSampleTemplate} variant="outline" className="w-full sm:w-auto">
                      <FileSpreadsheet className="mr-2 h-4 w-4" />
                      Sample Template
                    </Button>
                    <Button asChild className="w-full sm:w-auto">
                      <Link href="/items/new">
                          <PlusCircle className="mr-2 h-4 w-4" />
                          Add New Item
                      </Link>
                    </Button>
                  </>
                ) : (
                  selectedItemIds.size > 0 && (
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
                  )
                )}
                 <Button onClick={handleToggleSelectMode} variant={isSelectModeActive ? "secondary" : "outline"} className="w-full sm:w-auto">
                  {isSelectModeActive ? <XSquare className="mr-2 h-4 w-4" /> : <CheckSquare className="mr-2 h-4 w-4" />}
                  {isSelectModeActive ? 'Cancel Selection' : 'Select Items'}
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
              <div className="flex items-center py-2 px-4 border-b bg-muted/20 rounded-t-lg -mx-6 -mt-6 mb-3 sm:mx-0 sm:mt-0">
                <Checkbox
                  id="select-all-filtered"
                  checked={isAllFilteredSelected}
                  onCheckedChange={(checked) => handleSelectAllFiltered(Boolean(checked))}
                  aria-label="Select all currently filtered items"
                  className="mr-3"
                />
                <label htmlFor="select-all-filtered" className="text-sm font-medium cursor-pointer">
                  {isAllFilteredSelected ? 'Deselect All' : 'Select All'} ({filteredItems.length} items showing)
                </label>
              </div>
            )}
            {items.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <HardHat className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p className="text-lg font-semibold">No items in inventory yet.</p>
                <p>Click "Add New Item" or "Import Items" to get started.</p>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <PackageSearch className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p className="text-lg font-semibold">No items match your search.</p>
                <p>Try a different search term or clear the search.</p>
              </div>
            ) : (
              <ScrollArea className={isSelectModeActive ? "h-[calc(100vh-420px)]" : "h-[calc(100vh-360px)]" }>
                <ul className="space-y-3">
                  {filteredItems.map((item, index) => (
                    <li key={item.id}>
                      <div className="flex items-center justify-between p-4 bg-muted/20 rounded-lg hover:shadow-md transition-shadow">
                        {isSelectModeActive && (
                           <Checkbox
                            id={`select-item-${item.id}`}
                            checked={selectedItemIds.has(item.id)}
                            onCheckedChange={(checked) => handleItemSelectionChange(item.id, Boolean(checked))}
                            aria-label={`Select item ${item.name}`}
                            className="mr-4 shrink-0"
                          />
                        )}
                        <div className="flex items-center space-x-4 flex-grow min-w-0">
                          {item.imageUrl && (
                            <div className="relative h-16 w-16 rounded-md overflow-hidden shrink-0">
                              <Image src={item.imageUrl} alt={item.name} fill className="object-cover" data-ai-hint="product item" sizes="64px"/>
                            </div>
                          )}
                          <div className="flex-grow min-w-0">
                            <h4 className="font-semibold text-lg truncate" title={item.name}>{item.name}</h4>
                            <p className="text-sm text-muted-foreground font-code truncate">{item.itemCode || 'N/A'}</p>
                            <p className="text-md font-semibold text-primary">{formatCurrency(item.price)}</p>
                          </div>
                        </div>
                        {!isSelectModeActive && (
                          <div className="flex items-center space-x-2 shrink-0">
                            <Button variant="ghost" size="icon" asChild>
                              <Link href={`/items/edit/${item.id}`} aria-label={`Edit ${item.name}`}>
                                <Edit3 className="h-5 w-5 text-primary" />
                              </Link>
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" onClick={() => setItemToDelete(item)} aria-label={`Delete ${item.name}`}>
                                  <Trash2 className="h-5 w-5 text-destructive" />
                                </Button>
                              </AlertDialogTrigger>
                              {itemToDelete && itemToDelete.id === item.id && (
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to delete the item "<strong>{itemToDelete.name}</strong>"? This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel onClick={() => setItemToDelete(null)}>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDeleteItemConfirm} className="bg-destructive hover:bg-destructive/90">
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              )}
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

      <Dialog open={isPreviewDialogOpen} onOpenChange={(isOpen) => {
        setIsPreviewDialogOpen(isOpen);
        if (!isOpen) { 
          setItemsToPreview([]);
          resetFileInput();
        }
      }}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-xl">Import Preview</DialogTitle>
            <DialogDescription>
              Review the items parsed from your CSV file. Items with errors will be skipped.
            </DialogDescription>
          </DialogHeader>
          
          <div className="my-4">
            <p>
              <CheckCircle className="inline-block h-5 w-5 mr-1 text-green-600" /> 
              {validItemsForImportCount} item(s) ready for import.
            </p>
            {itemsWithIssuesCount > 0 && (
              <p className="mt-1">
                <AlertTriangle className="inline-block h-5 w-5 mr-1 text-orange-500" />
                {itemsWithIssuesCount} item(s) have issues and will be skipped.
              </p>
            )}
          </div>

          <ScrollArea className="h-[400px] border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Status</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price (CSV)</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Messages</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {itemsToPreview.map((pItem) => (
                  <TableRow key={pItem.id} className={!pItem.isValid ? "bg-red-50 dark:bg-red-900/30" : ""}>
                    <TableCell>
                      {pItem.isValid ? 
                        <Badge variant="default" className="bg-green-600 hover:bg-green-700">Valid</Badge> : 
                        <Badge variant="destructive">Error</Badge>
                      }
                    </TableCell>
                    <TableCell className="font-medium">{pItem.name || <span className="italic text-muted-foreground">N/A</span>}</TableCell>
                    <TableCell>
                      {pItem.categoryName || <span className="italic text-muted-foreground">{pItem.categoryId || 'N/A'}</span>}
                      {!pItem.categoryName && pItem.categoryId && <AlertTriangle className="inline-block h-4 w-4 ml-1 text-orange-500" title="Category ID not found"/>}
                    </TableCell>
                    <TableCell>{pItem.price || <span className="italic text-muted-foreground">N/A</span>}</TableCell>
                    <TableCell className="font-code">{pItem.itemCode || <span className="italic text-muted-foreground">N/A</span>}</TableCell>
                    <TableCell>
                      {pItem.validationMessages.length > 0 ? (
                        <ul className="list-disc list-inside text-xs">
                          {pItem.validationMessages.map((msg, i) => <li key={i}>{msg}</li>)}
                        </ul>
                      ) : (
                        <span className="text-green-600">OK</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={handleCancelImport}>
              <XCircle className="mr-2 h-4 w-4" /> Cancel
            </Button>
            <Button onClick={handleConfirmImport} disabled={validItemsForImportCount === 0}>
              <UploadCloud className="mr-2 h-4 w-4" /> Upload {validItemsForImportCount} Item(s)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {itemToDelete && (
        <AlertDialog open={!!itemToDelete} onOpenChange={(isOpen) => { if (!isOpen) setItemToDelete(null); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete the item "<strong>{itemToDelete.name}</strong>"? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setItemToDelete(null)}>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteItemConfirm} className="bg-destructive hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
    

    