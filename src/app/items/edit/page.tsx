
"use client";

import { useState, useRef } from 'react';
import { AppHeader } from '@/components/pos/AppHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { usePos } from '@/context/PosContext';
import { Edit3, HardHat, PackageSearch, PlusCircle, List, Search as SearchIcon, UploadCloud, FileSpreadsheet } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';
import Papa from 'papaparse';
import { useToast } from "@/hooks/use-toast";
import type { Item } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export default function EditItemListPage() {
  const { items, formatCurrency, categories, addItemToContext } = usePos();
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.itemCode && item.itemCode.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleDownloadSampleTemplate = () => {
    const csvHeader = "name,category_id,price,item_code\n";
    const csvExample1 = `"Super Laptop Pro","cat1",1299.99,"ELEC-LP-001"\n`;
    const csvExample2 = `"Organic Cotton T-Shirt","cat2",24.99,"APRL-TS-001"\n`;
    const comments = `# Item Import Template\n# Required columns: name, category_id, price. item_code is optional.\n# Ensure category_id matches an existing Category ID in your system (e.g., ${categories.length > 0 ? categories[0].id : 'cat1'}).\n# Price should be a number.\n# Example:\n`;
    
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

  const handleFileSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        let importedCount = 0;
        let skippedCount = 0;
        const errorMessages: string[] = [];

        results.data.forEach((row: any, index: number) => {
          const { name, category_id, price, item_code } = row;

          if (!name || !category_id || price === undefined || price === null) {
            skippedCount++;
            errorMessages.push(`Row ${index + 2}: Missing required fields (name, category_id, price).`);
            return;
          }

          const categoryExists = categories.find(cat => cat.id === category_id);
          if (!categoryExists) {
            skippedCount++;
            errorMessages.push(`Row ${index + 2}: Invalid category_id "${category_id}". Category not found.`);
            return;
          }

          const parsedPrice = parseFloat(price);
          if (isNaN(parsedPrice) || parsedPrice < 0) {
            skippedCount++;
            errorMessages.push(`Row ${index + 2}: Invalid price "${price}". Must be a non-negative number.`);
            return;
          }

          const newItem: Item = {
            id: uuidv4(), // Let PosContext handle ID generation or use its own
            name: String(name).trim(),
            category: String(category_id).trim(),
            price: parsedPrice,
            itemCode: item_code ? String(item_code).trim() : undefined,
            // description and imageUrl are not part of this import
          };
          
          addItemToContext(newItem); // This will show individual toasts
          importedCount++;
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
            title: "Import Issues",
            description: `${skippedCount} row(s) skipped. ${errorMessages.length > 0 ? errorMessages.join(' ') : ''}`,
          });
        }
        if (importedCount === 0 && skippedCount === 0 && results.data.length > 0) {
           toast({
            title: "Import Notice",
            description: "No new items were imported from the file. It might be empty or all rows had issues.",
          });
        } else if (results.data.length === 0) {
           toast({
            title: "Import Notice",
            description: "The selected file was empty or contained no data rows.",
          });
        }


        // Reset file input
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      },
      error: (error) => {
        toast({
          variant: "destructive",
          title: "Import Error",
          description: `Failed to parse CSV: ${error.message}`,
        });
         if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    });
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
                  Manage Items
                </CardTitle>
                <CardDescription>
                  View, search, and manage your product inventory. Click the pencil icon to edit an item.
                </CardDescription>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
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
              </div>
            </div>
            <div className="mt-6 relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search items by name or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full"
              />
            </div>
          </CardHeader>
          <CardContent>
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
              <ul className="space-y-3">
                {filteredItems.map((item, index) => (
                  <li key={item.id}>
                    <div className="flex items-center justify-between p-4 bg-muted/20 rounded-lg hover:shadow-md transition-shadow">
                      <div className="flex items-center space-x-4">
                        {item.imageUrl && (
                          <div className="relative h-16 w-16 rounded-md overflow-hidden shrink-0">
                            <Image src={item.imageUrl} alt={item.name} fill className="object-cover" data-ai-hint="product item"/>
                          </div>
                        )}
                        <div>
                          <h4 className="font-semibold text-lg">{item.name}</h4>
                          <p className="text-sm text-muted-foreground font-code">{item.itemCode || 'N/A'}</p>
                          <p className="text-md font-semibold text-primary">{formatCurrency(item.price)}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/items/edit/${item.id}`} aria-label={`Edit ${item.name}`}>
                          <Edit3 className="h-5 w-5 text-primary" />
                        </Link>
                      </Button>
                    </div>
                    {index < filteredItems.length - 1 && <Separator className="my-3" />}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
