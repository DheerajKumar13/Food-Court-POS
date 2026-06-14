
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
  CheckSquare, Tags, Boxes, Edit3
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
  price: string;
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
          toast({ variant: "destructive", title: "Empty File" });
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
      const name = String(row[nameHeader] || "").trim();
      const categoryId = String(row[categoryHeader] || "").trim();
      const priceStr = String(row[priceHeader] || "").trim();
      const itemCode = String(row[codeHeader] || "").trim();

      const validationMessages: string[] = [];
      let isValid = true;
      let parsedPrice = parseFloat(priceStr);
      
      const foundCategory = categories.find(c => c.id === categoryId || c.name.toLowerCase() === categoryId.toLowerCase());

      if (!name) { validationMessages.push("Name missing"); isValid = false; }
      if (!categoryId) { validationMessages.push("Category missing"); isValid = false; }
      else if (!foundCategory) { validationMessages.push(`Category "${categoryId}" unknown`); isValid = false; }
      if (isNaN(parsedPrice)) { validationMessages.push("Invalid price"); isValid = false; }

      return {
        id: uuidv4(),
        name,
        categoryId: foundCategory?.id || categoryId,
        categoryName: foundCategory?.name,
        price: priceStr,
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
    let count = 0;
    itemsToPreview.forEach(item => {
      if (item.isValid && item.parsedPrice !== undefined) {
        addItemToContext({
          id: uuidv4(),
          name: item.name,
          category: item.categoryId,
          price: item.parsedPrice,
          itemCode: item.itemCode,
        });
        count++;
      }
    });
    toast({ title: "Imported", description: `${count} items added.` });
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
            <p className="text-muted-foreground">Manage your products, categories, and bulk operations here.</p>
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
              <DialogDescription>Review these items using the mapping from your settings.</DialogDescription>
            </DialogHeader>
            <ScrollArea className="h-[400px] mt-4 border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Errors</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {itemsToPreview.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell><Badge variant={item.isValid ? "default" : "destructive"}>{item.isValid ? "OK" : "Error"}</Badge></TableCell>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>{item.categoryName || item.categoryId}</TableCell>
                      <TableCell>{item.parsedPrice ? formatCurrency(item.parsedPrice) : item.price}</TableCell>
                      <TableCell className="text-xs text-destructive">{item.validationMessages.join(', ')}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
            <DialogFooter className="mt-6 flex justify-between">
              <Button variant="outline" asChild><Link href="/settings">Edit CSV Mapping</Link></Button>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setIsPreviewDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleConfirmImport} disabled={!itemsToPreview.some(i => i.isValid)}>
                  Import {itemsToPreview.filter(i => i.isValid).length} Valid Items
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
