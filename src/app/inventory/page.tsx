
"use client";

import { useState, useMemo, useRef } from 'react';
import { AppHeader } from '@/components/pos/AppHeader';
import { ItemForm } from '@/components/pos/ItemForm';
import { CategoryForm } from '@/components/pos/CategoryForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { usePos } from '@/context/PosContext';
import { 
  PlusCircle, Search, Trash2, List, UploadCloud, 
  FileSpreadsheet, CheckCircle, PackageSearch, XSquare, 
  CheckSquare, Tags, Boxes, Edit3, AlertCircle
} from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import Papa from 'papaparse';
import { v4 as uuidv4 } from 'uuid';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';
import type { Item, MappingEntry } from '@/types';

interface PreviewItem {
  id: string;
  name: string;
  categoryId: string;
  categoryName?: string;
  priceRaw: string;
  itemCode?: string;
  isValid: boolean;
  parsedPrice?: number;
  validationMessages: string[];
}

export default function InventoryPage() {
  const { items, categories, formatCurrency, deleteItemFromContext, addItemToContext, csvMapping } = usePos();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [isSelectModeActive, setIsSelectModeActive] = useState(false);
  const [selectedItemIds, setSelectedItemIds] = useState<Set<string>>(new Set());
  
  const [isPreviewDialogOpen, setIsPreviewDialogOpen] = useState(false);
  const [itemsToPreview, setItemsToPreview] = useState<PreviewItem[]>([]);

  const filteredItems = useMemo(() => items.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.itemCode && item.itemCode.toLowerCase().includes(searchTerm.toLowerCase()))
  ), [items, searchTerm]);

  const handleImportClick = () => fileInputRef.current?.click();

  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.data.length === 0) {
          toast({ variant: "destructive", title: "Empty File", description: "The CSV file contains no data." });
          return;
        }
        processCsvData(results.data);
      },
      error: (error) => toast({ variant: "destructive", title: "Parse Error", description: error.message })
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const getHeaderFromMapping = (field: string): string => {
    const entry = csvMapping.find(m => m.field === field);
    return entry?.header || field;
  };

  const processCsvData = (data: any[]) => {
    const nameHeader = getHeaderFromMapping('name');
    const categoryHeader = getHeaderFromMapping('category');
    const priceHeader = getHeaderFromMapping('price');
    const codeHeader = getHeaderFromMapping('itemCode');

    const previewList: PreviewItem[] = data.map((row) => {
      // Robust header lookup (case-insensitive and trimmed)
      const getValue = (header: string) => {
        const key = Object.keys(row).find(k => k.trim().toLowerCase() === header.trim().toLowerCase());
        return key ? String(row[key] || "").trim() : "";
      };

      const name = getValue(nameHeader);
      const categoryStr = getValue(categoryHeader);
      const priceStr = getValue(priceHeader);
      const itemCode = getValue(codeHeader);

      const validationMessages: string[] = [];
      let isValid = true;
      
      // Clean price string: remove currency symbols, commas, etc.
      const cleanPriceStr = priceStr.replace(/[^\d.-]/g, '');
      let parsedPrice = parseFloat(cleanPriceStr);
      
      const foundCategory = categories.find(c => 
        c.id.toLowerCase() === categoryStr.toLowerCase() || 
        c.name.toLowerCase() === categoryStr.toLowerCase()
      );

      if (!name) { validationMessages.push("Item name is missing."); isValid = false; }
      if (!categoryStr) { validationMessages.push("Category is missing."); isValid = false; }
      else if (!foundCategory) { validationMessages.push(`Category "${categoryStr}" not found.`); isValid = false; }
      
      if (!priceStr) { validationMessages.push("Price is missing."); isValid = false; }
      else if (isNaN(parsedPrice)) { validationMessages.push(`Invalid price: "${priceStr}"`); isValid = false; }

      return {
        id: uuidv4(),
        name,
        categoryId: foundCategory?.id || categoryStr,
        categoryName: foundCategory?.name,
        priceRaw: priceStr,
        itemCode,
        isValid,
        parsedPrice: isNaN(parsedPrice) ? undefined : parsedPrice,
        validationMessages,
      };
    });
    setItemsToPreview(previewList);
    setIsPreviewDialogOpen(true);
  };

  const handleConfirmImport = () => {
    const validItems = itemsToPreview.filter(i => i.isValid && i.parsedPrice !== undefined);
    
    validItems.forEach(item => {
      addItemToContext({
        id: uuidv4(),
        name: item.name,
        category: item.categoryId,
        price: item.parsedPrice!,
        itemCode: item.itemCode,
      });
    });
    
    toast({ 
      title: "Import Successful", 
      description: `Successfully added ${validItems.length} items to your inventory.` 
    });
    setIsPreviewDialogOpen(false);
  };

  const handleItemSelectionChange = (itemId: string, checked: boolean) => {
    setSelectedItemIds(prev => {
      const next = new Set(prev);
      if (checked) next.add(itemId); else next.delete(itemId);
      return next;
    });
  };

  const handleBulkDelete = () => {
    selectedItemIds.forEach(id => deleteItemFromContext(id));
    setSelectedItemIds(new Set());
    setIsSelectModeActive(false);
    toast({ title: "Deleted", description: `${selectedItemIds.size} items removed.` });
  };

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-primary flex items-center">
              <Boxes className="mr-3 h-8 w-8" />
              Inventory Management
            </h1>
            <p className="text-muted-foreground">Manage products, categories, and bulk imports with IST support.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Dialog>
              <DialogTrigger asChild><Button><PlusCircle className="mr-2 h-4 w-4" /> Add Item</Button></DialogTrigger>
              <DialogContent className="max-w-2xl"><ItemForm onSubmitSuccess={() => toast({title: "Created"})} /></DialogContent>
            </Dialog>
            <Dialog>
              <DialogTrigger asChild><Button variant="outline"><Tags className="mr-2 h-4 w-4" /> Add Category</Button></DialogTrigger>
              <DialogContent><CategoryForm onSubmitSuccess={() => toast({title: "Created"})} /></DialogContent>
            </Dialog>
            <Button variant="secondary" onClick={handleImportClick}>
              <UploadCloud className="mr-2 h-4 w-4" /> Bulk Import
            </Button>
            <input type="file" ref={fileInputRef} hidden accept=".csv" onChange={handleFileSelected} />
          </div>
        </div>

        <Card className="shadow-xl">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="relative w-full sm:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search name or code..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-9" />
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                {isSelectModeActive && selectedItemIds.size > 0 && (
                  <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
                    <Trash2 className="mr-2 h-4 w-4" /> Delete ({selectedItemIds.size})
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => { setIsSelectModeActive(!isSelectModeActive); setSelectedItemIds(new Set()); }}>
                  {isSelectModeActive ? <XSquare className="mr-2 h-4 w-4" /> : <CheckSquare className="mr-2 h-4 w-4" />}
                  {isSelectModeActive ? "Cancel" : "Select"}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[60vh]">
              {filteredItems.length === 0 ? (
                <div className="text-center py-20 text-muted-foreground">
                  <PackageSearch className="mx-auto h-16 w-16 mb-4 opacity-20" />
                  <p>No items found.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredItems.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-4 bg-muted/20 rounded-lg hover:bg-muted/30 transition-colors">
                      <div className="flex items-center space-x-4 flex-grow min-w-0">
                        {isSelectModeActive && (
                          <Checkbox checked={selectedItemIds.has(item.id)} onCheckedChange={(c) => handleItemSelectionChange(item.id, !!c)} />
                        )}
                        <div className="flex-grow min-w-0">
                          <p className="font-semibold truncate">{item.name}</p>
                          <p className="text-xs text-muted-foreground font-code">{item.itemCode || 'No Code'}</p>
                          <p className="text-sm font-bold text-primary">{formatCurrency(item.price)}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={`/items/edit/${item.id}`}><Edit3 className="h-4 w-4" /></Link>
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => deleteItemFromContext(item.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        <Dialog open={isPreviewDialogOpen} onOpenChange={setIsPreviewDialogOpen}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Import Preview</DialogTitle>
              <DialogDescription>Review mapped items. Errors must be fixed in CSV or Settings before importing.</DialogDescription>
            </DialogHeader>
            <ScrollArea className="h-[400px] mt-4 border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Issues</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {itemsToPreview.map((item) => (
                    <TableRow key={item.id} className={item.isValid ? "" : "bg-destructive/5"}>
                      <TableCell>
                        <Badge variant={item.isValid ? "default" : "destructive"}>
                          {item.isValid ? "OK" : "Error"}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{item.name || <span className="text-destructive">Missing</span>}</TableCell>
                      <TableCell>{item.categoryName || <span className="text-destructive italic">{item.categoryId || 'Missing'}</span>}</TableCell>
                      <TableCell>{item.parsedPrice !== undefined ? formatCurrency(item.parsedPrice) : <span className="text-destructive">{item.priceRaw}</span>}</TableCell>
                      <TableCell className="text-xs text-destructive">
                        {item.validationMessages.length > 0 && (
                          <div className="flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            {item.validationMessages.join(', ')}
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
            <DialogFooter className="mt-6 flex justify-between sm:justify-between items-center">
              <div className="text-sm text-muted-foreground">
                {itemsToPreview.filter(i => i.isValid).length} of {itemsToPreview.length} items ready.
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setIsPreviewDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleConfirmImport} disabled={!itemsToPreview.some(i => i.isValid)}>
                  Add Valid Items
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
