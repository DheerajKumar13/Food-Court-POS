
"use client";

import { useState, useRef } from 'react';
import { AppHeader } from '@/components/pos/AppHeader';
import { ItemForm } from '@/components/pos/ItemForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { UploadCloud, FileSpreadsheet, CheckCircle, AlertTriangle, XCircle, Settings2, ArrowRight } from 'lucide-react';
import { usePos } from '@/context/PosContext';
import { useToast } from "@/hooks/use-toast";
import Papa from 'papaparse';
import { v4 as uuidv4 } from 'uuid';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import type { Item } from '@/types';

interface Mapping {
  name: string;
  category: string;
  price: string;
  itemCode: string;
}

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

export default function NewItemPage() {
  const { categories, addItemToContext } = usePos();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [csvData, setCsvData] = useState<any[]>([]);
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Mapping>({ name: '', category: '', price: '', itemCode: '' });
  
  const [isMappingDialogOpen, setIsMappingDialogOpen] = useState(false);
  const [isPreviewDialogOpen, setIsPreviewDialogOpen] = useState(false);
  const [itemsToPreview, setItemsToPreview] = useState<PreviewItem[]>([]);

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.data.length === 0) {
          toast({ variant: "destructive", title: "Empty File", description: "The CSV file has no data." });
          return;
        }
        setCsvData(results.data);
        setCsvHeaders(Object.keys(results.data[0]));
        // Try to auto-guess mapping
        const headers = Object.keys(results.data[0]).map(h => h.toLowerCase());
        setMapping({
          name: Object.keys(results.data[0])[headers.indexOf('name')] || '',
          category: Object.keys(results.data[0])[headers.findIndex(h => h.includes('category'))] || '',
          price: Object.keys(results.data[0])[headers.indexOf('price')] || '',
          itemCode: Object.keys(results.data[0])[headers.findIndex(h => h.includes('code') || h.includes('sku'))] || '',
        });
        setIsMappingDialogOpen(true);
      },
      error: (error) => {
        toast({ variant: "destructive", title: "Parse Error", description: error.message });
      }
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleApplyMapping = () => {
    const previewList: PreviewItem[] = csvData.map((row) => {
      const name = String(row[mapping.name] || "").trim();
      const categoryId = String(row[mapping.category] || "").trim();
      const priceStr = String(row[mapping.price] || "").trim();
      const itemCode = mapping.itemCode ? String(row[mapping.itemCode] || "").trim() : undefined;

      const validationMessages: string[] = [];
      let isValid = true;
      let parsedPrice: number | undefined = undefined;
      let categoryName: string | undefined = undefined;

      if (!name) { validationMessages.push("Name missing"); isValid = false; }
      
      const foundCategory = categories.find(c => c.id === categoryId || c.name.toLowerCase() === categoryId.toLowerCase());
      if (!categoryId) {
        validationMessages.push("Category ID missing");
        isValid = false;
      } else if (!foundCategory) {
        validationMessages.push(`Category "${categoryId}" not found`);
        isValid = false;
      } else {
        categoryName = foundCategory.name;
      }

      parsedPrice = parseFloat(priceStr);
      if (isNaN(parsedPrice) || parsedPrice < 0) {
        validationMessages.push("Invalid price");
        isValid = false;
        parsedPrice = undefined;
      }

      return {
        id: uuidv4(),
        name,
        categoryId: foundCategory?.id || categoryId,
        categoryName,
        price: priceStr,
        itemCode,
        isValid,
        parsedPrice,
        validationMessages,
      };
    });

    setItemsToPreview(previewList);
    setIsMappingDialogOpen(false);
    setIsPreviewDialogOpen(true);
  };

  const handleConfirmImport = () => {
    let imported = 0;
    itemsToPreview.forEach(item => {
      if (item.isValid && item.parsedPrice !== undefined) {
        addItemToContext({
          id: uuidv4(),
          name: item.name,
          category: item.categoryId,
          price: item.parsedPrice,
          itemCode: item.itemCode,
        });
        imported++;
      }
    });

    toast({ title: "Import Complete", description: `Successfully imported ${imported} items.` });
    setIsPreviewDialogOpen(false);
    setItemsToPreview([]);
  };

  const handleDownloadSample = () => {
    const csvContent = "name,category_id,price,item_code\n" +
      "Apple,cat1,10.00,FRUIT-001\n" +
      "Orange,cat1,12.50,FRUIT-002";
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_items.csv';
    a.click();
  };

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8 space-y-8">
        <Card className="shadow-lg border-primary/20 bg-primary/5">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle className="text-xl font-headline flex items-center text-primary">
                  <UploadCloud className="mr-2 h-5 w-5" />
                  Bulk Import Items
                </CardTitle>
                <CardDescription>
                  Upload a CSV file to add multiple items at once. You can map your own fields.
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleDownloadSample}>
                  <FileSpreadsheet className="mr-2 h-4 w-4" />
                  Sample CSV
                </Button>
                <Button size="sm" onClick={handleImportClick}>
                  <UploadCloud className="mr-2 h-4 w-4" />
                  Upload CSV
                </Button>
                <input type="file" ref={fileInputRef} hidden accept=".csv" onChange={handleFileSelected} />
              </div>
            </div>
          </CardHeader>
        </Card>

        <ItemForm />

        {/* Mapping Dialog */}
        <Dialog open={isMappingDialogOpen} onOpenChange={setIsMappingDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center">
                <Settings2 className="mr-2 h-5 w-5" />
                Map CSV Fields
              </DialogTitle>
              <DialogDescription>
                Select which column in your CSV matches each item property.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Item Name *</label>
                <Select value={mapping.name} onValueChange={(v) => setMapping(prev => ({ ...prev, name: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select column" /></SelectTrigger>
                  <SelectContent>{csvHeaders.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Category ID/Name *</label>
                <Select value={mapping.category} onValueChange={(v) => setMapping(prev => ({ ...prev, category: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select column" /></SelectTrigger>
                  <SelectContent>{csvHeaders.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Price (INR) *</label>
                <Select value={mapping.price} onValueChange={(v) => setMapping(prev => ({ ...prev, price: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select column" /></SelectTrigger>
                  <SelectContent>{csvHeaders.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Item Code (Optional)</label>
                <Select value={mapping.itemCode} onValueChange={(v) => setMapping(prev => ({ ...prev, itemCode: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select column" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {csvHeaders.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setIsMappingDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleApplyMapping} className="gap-2">
                Continue to Preview <ArrowRight className="h-4 w-4" />
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Preview Dialog */}
        <Dialog open={isPreviewDialogOpen} onOpenChange={setIsPreviewDialogOpen}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Import Preview</DialogTitle>
              <DialogDescription>
                Review the items before they are added to your inventory.
              </DialogDescription>
            </DialogHeader>
            <ScrollArea className="h-[400px] mt-4 border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Errors</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {itemsToPreview.map((item) => (
                    <TableRow key={item.id} className={!item.isValid ? "bg-destructive/5" : ""}>
                      <TableCell>
                        {item.isValid ? 
                          <Badge className="bg-green-600 hover:bg-green-700">Valid</Badge> : 
                          <Badge variant="destructive">Error</Badge>
                        }
                      </TableCell>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>{item.categoryName || <span className="text-destructive">{item.categoryId}</span>}</TableCell>
                      <TableCell>{item.parsedPrice ? `₹${item.parsedPrice.toFixed(2)}` : <span className="text-destructive">{item.price}</span>}</TableCell>
                      <TableCell className="font-code">{item.itemCode || '-'}</TableCell>
                      <TableCell>
                        {item.validationMessages.length > 0 ? (
                          <div className="text-xs text-destructive space-y-1">
                            {item.validationMessages.map((m, i) => <div key={i}>{m}</div>)}
                          </div>
                        ) : (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
            <DialogFooter className="mt-6">
              <Button variant="outline" onClick={() => { setIsPreviewDialogOpen(false); setIsMappingDialogOpen(true); }}>
                Back to Mapping
              </Button>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setIsPreviewDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleConfirmImport} disabled={itemsToPreview.every(i => !i.isValid)}>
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
