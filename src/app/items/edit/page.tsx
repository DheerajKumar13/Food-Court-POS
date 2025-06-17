
"use client";

import { useState } from 'react';
import { AppHeader } from '@/components/pos/AppHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { usePos } from '@/context/PosContext';
import { Edit3, HardHat, PackageSearch, PlusCircle, List, Search as SearchIcon } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';

export default function EditItemListPage() {
  const { items, formatCurrency } = usePos();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.itemCode && item.itemCode.toLowerCase().includes(searchTerm.toLowerCase()))
  );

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
               <Button asChild>
                  <Link href="/items/new">
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Add New Item
                  </Link>
              </Button>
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
                <p>Click "Add New Item" to get started.</p>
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
