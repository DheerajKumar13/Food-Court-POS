
"use client";

import { AppHeader } from '@/components/pos/AppHeader';
import { ItemForm } from '@/components/pos/ItemForm';
import { usePos } from '@/context/PosContext';
import { useParams, useRouter } from 'next/navigation';
import type { Item } from '@/types';
import { useEffect, useState } from 'react';
import { AlertTriangle, PackageSearch, Trash2, Save } from 'lucide-react'; // Added Save icon
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

export default function EditItemFormPage() {
  const router = useRouter();
  const params = useParams();
  const { getItemById, deleteItemFromContext } = usePos();
  const [item, setItem] = useState<Item | undefined | null>(undefined); // undefined: loading, null: not found
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const itemId = typeof params.itemId === 'string' ? params.itemId : undefined;
  const itemFormId = "edit-item-form"; // Unique ID for the form

  useEffect(() => {
    if (itemId) {
      const foundItem = getItemById(itemId);
      setItem(foundItem || null); 
    } else {
      setItem(null); 
    }
  }, [itemId, getItemById]);

  const handleFormSubmitSuccess = () => {
    router.push('/items/edit'); 
  };

  const handleDeleteItem = () => {
    if (item) {
      deleteItemFromContext(item.id);
      setIsDeleteDialogOpen(false);
      router.push('/items/edit');
    }
  };

  if (item === undefined) {
    return (
      <div className="flex flex-col min-h-screen">
        <AppHeader />
        <main className="flex-grow container mx-auto px-4 py-8 flex items-center justify-center">
          <PackageSearch className="h-12 w-12 animate-spin text-primary" />
          <p className="ml-4 text-lg text-muted-foreground">Loading item details...</p>
        </main>
      </div>
    );
  }

  if (item === null) {
    return (
      <div className="flex flex-col min-h-screen">
        <AppHeader />
        <main className="flex-grow container mx-auto px-4 py-8">
          <Card className="max-w-lg mx-auto shadow-xl border-destructive">
            <CardHeader>
              <CardTitle className="text-2xl font-headline text-destructive flex items-center">
                <AlertTriangle className="mr-2 h-6 w-6" />
                Item Not Found
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="mb-4">The item you are trying to edit could not be found.</p>
              <Button asChild variant="outline">
                <Link href="/items/edit">Back to Item List</Link>
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <ItemForm 
          initialData={item} 
          onSubmitSuccess={handleFormSubmitSuccess} 
          showSubmitButton={false} // Disable internal submit button
          formId={itemFormId}      // Pass form ID
        />
        <div className="max-w-2xl mx-auto mt-6 flex items-center space-x-4">
          <Button 
            type="submit" 
            form={itemFormId} // Connects to the form inside ItemForm
            size="lg" 
            className="flex-1" // Save button takes more space
          >
            <Save className="mr-2 h-5 w-5" />
            Save Changes
          </Button>
          <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="lg" className="w-auto"> {/* Delete button takes its content width */}
                <Trash2 className="mr-2 h-5 w-5" />
                Delete Item
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
                <AlertDialogDescription>
                  You are about to delete the item "<strong>{item.name}</strong>". This action cannot be undone. Are you sure?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setIsDeleteDialogOpen(false)}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteItem} className="bg-destructive hover:bg-destructive/90">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </main>
    </div>
  );
}
