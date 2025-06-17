
"use client";

import { useState } from 'react';
import { AppHeader } from '@/components/pos/AppHeader';
import { CategoryForm } from '@/components/pos/CategoryForm';
import { usePos } from '@/context/PosContext';
import type { Category } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Trash2, ListChecks, PlusCircle, PackageSearch } from 'lucide-react';
import Image from 'next/image';

export default function NewCategoryPage() {
  const { categories, deleteCategory, items, formatCurrency } = usePos();
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);

  const handleDeleteCategory = () => {
    if (categoryToDelete) {
      deleteCategory(categoryToDelete.id);
      setCategoryToDelete(null); // Close dialog and reset
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        
        <div className="md:sticky md:top-24">
          <CategoryForm />
        </div>

        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-headline text-primary flex items-center">
              <ListChecks className="mr-2 h-6 w-6" />
              Manage Categories
            </CardTitle>
            <CardDescription>
              View, delete, or see items within existing categories using the popover.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {categories.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <PlusCircle className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p className="text-lg font-semibold">No categories yet.</p>
                <p>Use the form to add your first category.</p>
              </div>
            ) : (
              <ScrollArea className="h-[300px] md:h-[400px] pr-3">
                <ul className="space-y-3">
                  {categories.map((category, index) => {
                    const categoryItems = items.filter(item => item.category === category.id);
                    return (
                      <li key={category.id}>
                        <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg hover:shadow-md transition-shadow">
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button variant="link" className="font-medium p-0 h-auto text-base text-card-foreground hover:text-primary">
                                {category.name}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-80 z-50" side="bottom" align="start">
                              <div className="grid gap-4">
                                <div className="space-y-2">
                                  <h4 className="font-medium leading-none text-primary">Items in "{category.name}"</h4>
                                  <p className="text-sm text-muted-foreground">
                                    {categoryItems.length > 0 ? `Showing ${categoryItems.length} item(s).` : 'No items in this category.'}
                                  </p>
                                </div>
                                {categoryItems.length > 0 ? (
                                  <ScrollArea className="h-[200px]">
                                    <div className="grid gap-2 pr-3">
                                      {categoryItems.map((item) => (
                                        <div key={item.id} className="flex items-center space-x-2 p-2 border rounded-md bg-background hover:bg-muted/50">
                                          {item.imageUrl && (
                                            <div className="relative h-10 w-10 rounded-sm overflow-hidden shrink-0">
                                              <Image src={item.imageUrl} alt={item.name} fill className="object-cover" data-ai-hint="product item" sizes="40px"/>
                                            </div>
                                          )}
                                          <div className="flex-grow">
                                            <p className="text-sm font-medium leading-none">{item.name}</p>
                                            <p className="text-xs text-muted-foreground">{formatCurrency(item.price)}</p>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </ScrollArea>
                                ) : (
                                  <div className="text-center py-4 text-muted-foreground">
                                    <PackageSearch className="mx-auto h-10 w-10 mb-2 opacity-50" />
                                    <p className="text-sm">No items found.</p>
                                  </div>
                                )}
                              </div>
                            </PopoverContent>
                          </Popover>

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" onClick={() => setCategoryToDelete(category)} aria-label={`Delete category ${category.name}`}>
                                <Trash2 className="h-5 w-5 text-destructive" />
                              </Button>
                            </AlertDialogTrigger>
                            {categoryToDelete && categoryToDelete.id === category.id && (
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action will delete the category "<strong>{categoryToDelete.name}</strong>". 
                                    This cannot be undone. Items in this category will no longer be associated with it.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel onClick={() => setCategoryToDelete(null)}>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={handleDeleteCategory} className="bg-destructive hover:bg-destructive/90">
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            )}
                          </AlertDialog>
                        </div>
                        {index < categories.length - 1 && <Separator className="my-2" />}
                      </li>
                    );
                  })}
                </ul>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
