"use client";

import { AppHeader } from '@/components/pos/AppHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { usePos } from '@/context/PosContext';
import { Edit3, HardHat, PackageSearch, PlusCircle } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function EditItemListPage() {
  const { items, formatCurrency } = usePos();

  // In a real app, clicking an item would navigate to a form pre-filled with its data:
  // e.g., router.push(`/items/${item.id}/edit-form`) if such a route existed.
  // For this placeholder, we'll just list them.

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <Card className="shadow-xl">
          <CardHeader className="flex flex-row justify-between items-center">
            <div>
              <CardTitle className="text-2xl font-headline text-primary flex items-center">
                <PackageSearch className="mr-2 h-6 w-6" />
                Manage Items
              </CardTitle>
              <CardDescription>
                View and manage your product inventory. Click an item to edit (placeholder).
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map(item => (
                  <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    {item.imageUrl && (
                      <div className="relative h-40 w-full">
                        <Image src={item.imageUrl} alt={item.name} fill className="object-cover" data-ai-hint="product item"/>
                      </div>
                    )}
                    <CardHeader>
                      <CardTitle className="truncate text-lg">{item.name}</CardTitle>
                      <CardDescription className="font-code text-xs">{item.itemCode || 'N/A'}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground h-12 overflow-hidden">{item.description}</p>
                      <p className="text-xl font-semibold text-primary mt-2">{formatCurrency(item.price)}</p>
                    </CardContent>
                    <CardFooter>
                       {/* Placeholder: In a real app, this button would link to an edit form for this specific item */}
                      <Button variant="outline" className="w-full" onClick={() => alert(`Editing "${item.name}" (placeholder). A form would open here.`)}>
                        <Edit3 className="mr-2 h-4 w-4" />
                        Edit Item (Placeholder)
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
