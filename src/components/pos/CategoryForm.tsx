
"use client";

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { usePos } from '@/context/PosContext';
import type { Category } from '@/types';
import { useRouter } from 'next/navigation';
import { Tags, Save } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const categorySchema = z.object({
  name: z.string().min(2, { message: "Category name must be at least 2 characters." }),
});

type CategoryFormData = z.infer<typeof categorySchema>;

interface CategoryFormProps {
  initialData?: Category; // For editing (future enhancement)
  onSubmitSuccess?: () => void;
}

export function CategoryForm({ initialData, onSubmitSuccess }: CategoryFormProps) {
  const { addCategoryToContext } = usePos();
  const router = useRouter();

  const form = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: initialData ? {
      name: initialData.name,
    } : {
      name: '',
    },
  });

  const onSubmit = (data: CategoryFormData) => {
    const categoryData: Category = {
      id: initialData?.id || uuidv4(), // Use existing ID if editing, else generate new
      name: data.name,
      // Icon can be added later or selected from a predefined list
    };

    if (initialData) {
      // Placeholder for edit logic:
      // editCategoryInContext(categoryData); 
      console.log("Editing category (placeholder):", categoryData);
      alert("Edit functionality is a placeholder. Category logged to console.");
    } else {
      addCategoryToContext(categoryData);
    }
    
    if (onSubmitSuccess) {
      onSubmitSuccess();
    } else {
      router.push('/'); // Default redirect to home
    }
    form.reset(); // Reset form after submission
  };

  return (
    <Card className="max-w-lg mx-auto shadow-xl">
      <CardHeader>
        <CardTitle className="text-2xl font-headline text-primary flex items-center">
          <Tags className="mr-2 h-6 w-6" />
          {initialData ? 'Edit Category' : 'Create New Category'}
        </CardTitle>
        <CardDescription>
          {initialData ? 'Update the details of the existing category.' : 'Enter the name for the new category.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Beverages" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" size="lg">
              <Save className="mr-2 h-5 w-5" />
              {initialData ? 'Save Changes' : 'Create Category'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
