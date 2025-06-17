
"use client";

import { useState } from 'react';
import { AppHeader } from '@/components/pos/AppHeader';
import { CategoryForm } from '@/components/pos/CategoryForm';
import { usePos } from '@/context/PosContext';
import type { Category } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Trash2, ListChecks, PlusCircle } from 'lucide-react';

export default function NewCategoryPage() {
  const { categories, deleteCategory } = usePos();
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
        
        {/* Create New Category Section */}
        <div className="md:sticky md:top-24"> {/* Make form sticky on larger screens */}
          <CategoryForm />
        </div>

        {/* Manage Existing Categories Section */}
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-headline text-primary flex items-center">
              <ListChecks className="mr-2 h-6 w-6" />
              Manage Categories
            </CardTitle>
            <CardDescription>
              View and delete existing categories.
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
                  {categories.map((category, index) => (
                    <li key={category.id}>
                      <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg hover:shadow-md transition-shadow">
                        <span className="font-medium">{category.name}</span>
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
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
