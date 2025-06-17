
"use client";

import { useState } from 'react';
import { AppHeader } from '@/components/pos/AppHeader';
import { CategoryForm } from '@/components/pos/CategoryForm';
import { usePos } from '@/context/PosContext';
import type { Category, Item } from '@/types'; // Added Item type
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Trash2, ListChecks, PlusCircle, ArrowLeft, PackageSearch } from 'lucide-react'; // Added ArrowLeft, PackageSearch
import Image from 'next/image'; // Added Image

export default function NewCategoryPage() {
  const { categories, deleteCategory, items, formatCurrency } = usePos(); // Added items, formatCurrency
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);
  const [viewingItemsForCategory, setViewingItemsForCategory] = useState<Category | null>(null);

  const handleDeleteCategory = () => {
    if (categoryToDelete) {
      deleteCategory(categoryToDelete.id);
      if (viewingItemsForCategory && viewingItemsForCategory.id === categoryToDelete.id) {
        setViewingItemsForCategory(null); // If viewing deleted category, go back to list
      }
      setCategoryToDelete(null); // Close dialog and reset
    }
  };

  const handleViewItems = (category: Category) => {
    setViewingItemsForCategory(category);
  };

  const handleBackToCategoryList = () => {
    setViewingItemsForCategory(null);
  };

  const filteredItems = viewingItemsForCategory
    ? items.filter(item => item.category === viewingItemsForCategory.id)
    : [];

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        
        <div className="md:sticky md:top-24">
          <CategoryForm />
        </div>

        <Card className="shadow-xl">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl font-headline text-primary flex items-center">
                {viewingItemsForCategory ? (
                  <>
                    <Button variant="ghost" size="icon" onClick={handleBackToCategoryList} className="mr-2">
                      <ArrowLeft className="h-5 w-5" />
                    </Button>
                    Items in "{viewingItemsForCategory.name}"
                  </>
                ) : (
                  <>
                    <ListChecks className="mr-2 h-6 w-6" />
                    Manage Categories
                  </>
                )}
              </CardTitle>
            </div>
            <CardDescription>
              {viewingItemsForCategory 
                ? `Showing items for the category "${viewingItemsForCategory.name}".` 
                : "View, delete, or see items within existing categories."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {viewingItemsForCategory ? (
              // Display items for the selected category
              <>
                {filteredItems.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">
                    <PackageSearch className="mx-auto h-12 w-12 mb-4 opacity-50" />
                    <p className="text-lg font-semibold">No items in this category.</p>
                    <p>Add items to "{viewingItemsForCategory.name}" to see them here.</p>
                  </div>
                ) : (
                  <ScrollArea className="h-[300px] md:h-[400px] pr-3">
                    <ul className="space-y-3">
                      {filteredItems.map((item, index) => (
                        <li key={item.id}>
                          <div className="flex items-center space-x-3 p-3 bg-muted/20 rounded-lg">
                            {item.imageUrl && (
                              <div className="relative h-12 w-12 rounded-md overflow-hidden shrink-0">
                                <Image src={item.imageUrl} alt={item.name} fill className="object-cover" data-ai-hint="product item" />
                              </div>
                            )}
                            <div className="flex-grow">
                              <span className="font-medium">{item.name}</span>
                              <p className="text-sm text-muted-foreground">{formatCurrency(item.price)}</p>
                            </div>
                          </div>
                          {index < filteredItems.length - 1 && <Separator className="my-2" />}
                        </li>
                      ))}
                    </ul>
                  </ScrollArea>
                )}
              </>
            ) : (
              // Display list of categories
              <>
                {categories.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">
                    <PlusCircle className="mx-auto h-12 w-12 mb-4 opacity-50" />
                    <p className="text-lg font-semibold">No categories yet.</p>
                    <p>Use the form to add your first category.</p>
                  </div>
                ) : (
                  <ScrollArea className="h-[300px] md:h-[400px] pr-3">
                    <ul className="space-y-3">
                      {categories.map((category, index) => (
                        <li key={category.id}>
                          <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg hover:shadow-md transition-shadow">
                            <Button variant="link" onClick={() => handleViewItems(category)} className="font-medium p-0 h-auto text-base text-card-foreground hover:text-primary">
                              {category.name}
                            </Button>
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
                      ))}
                    </ul>
                  </ScrollArea>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
