
"use client";

import { AppHeader } from '@/components/pos/AppHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { usePos } from '@/context/PosContext';
import { Edit3, HardHat, PackageSearch, PlusCircle, List } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';

export default function EditItemListPage() {
  const { items, formatCurrency } = usePos();

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <Card className="shadow-xl">
          <CardHeader className="flex flex-row justify-between items-center">
            <div>
              <CardTitle className="text-2xl font-headline text-primary flex items-center">
                <List className="mr-2 h-6 w-6" />
                Manage Items
              </CardTitle>
              <CardDescription>
                View and manage your product inventory. Click the pencil icon to edit an item.
              </CardDescription>
            </div>
             <Button asChild>
                <Link href="/items/new">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add New Item
                </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {items.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <HardHat className="mx-auto h-12 w-12 mb-4" />
                <p className="text-lg font-semibold">No items in inventory yet.</p>
                <p>Click "Add New Item" to get started.</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {items.map((item, index) => (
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
                    {index < items.length - 1 && <Separator className="my-3" />}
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
