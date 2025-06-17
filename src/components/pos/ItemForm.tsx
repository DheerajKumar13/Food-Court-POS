
"use client";

import { useEffect } from 'react'; // Added useEffect import
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { usePos } from '@/context/PosContext';
import type { Item } from '@/types';
import { useRouter } from 'next/navigation';
import { PackagePlus, Save, Edit } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useToast } from "@/hooks/use-toast";

const itemSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  description: z.string().min(5, { message: "Description must be at least 5 characters." }),
  category: z.string().min(1, { message: "Please select a category." }),
  price: z.coerce.number().min(0.01, { message: "Price must be greater than 0." }),
  imageUrl: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
  itemCode: z.string().optional(),
});

type ItemFormData = z.infer<typeof itemSchema>;

interface ItemFormProps {
  initialData?: Item;
  onSubmitSuccess?: () => void;
}

export function ItemForm({ initialData, onSubmitSuccess }: ItemFormProps) {
  const { categories, addItemToContext, editItemInContext } = usePos();
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<ItemFormData>({
    resolver: zodResolver(itemSchema),
    defaultValues: initialData ? {
      ...initialData,
      price: initialData.price, // Zod coerces to number, so keep as number if initialData
      imageUrl: initialData.imageUrl || '',
      itemCode: initialData.itemCode || '',
    } : {
      name: '',
      description: '',
      category: '',
      price: 0,
      imageUrl: '',
      itemCode: `ITEM-${uuidv4().substring(0,4).toUpperCase()}`
    },
  });
  
  useEffect(() => { // Changed React.useEffect to useEffect
    if (initialData) {
      form.reset({
        ...initialData,
        price: initialData.price,
        imageUrl: initialData.imageUrl || '',
        itemCode: initialData.itemCode || '',
      });
    }
  }, [initialData, form]);

  const onSubmit = (data: ItemFormData) => {
    const itemData: Item = {
      id: initialData?.id || uuidv4(),
      name: data.name,
      description: data.description,
      category: data.category,
      price: data.price, // Zod schema ensures this is a number
      imageUrl: data.imageUrl,
      itemCode: data.itemCode,
    };

    if (initialData) {
      editItemInContext(itemData);
    } else {
      addItemToContext(itemData);
    }
    
    if (onSubmitSuccess) {
      onSubmitSuccess();
    } else {
      // Navigate to a more relevant page, like the item list or home
      router.push(initialData ? '/items/edit' : '/');
    }
    // form.reset(); // Resetting might not be desired if staying on the page for further edits or if redirecting
  };

  return (
    <Card className="max-w-2xl mx-auto shadow-xl">
      <CardHeader>
        <CardTitle className="text-2xl font-headline text-primary flex items-center">
          {initialData ? <Edit className="mr-2 h-6 w-6" /> : <PackagePlus className="mr-2 h-6 w-6" />}
          {initialData ? 'Edit Item' : 'Create New Item'}
        </CardTitle>
        <CardDescription>
          {initialData ? 'Update the details of the existing item.' : 'Fill in the details to add a new item to your inventory.'}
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
                  <FormLabel>Item Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Super Laptop Pro" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="A brief description of the item." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price (INR)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="imageUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Image URL (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="https://placehold.co/300x200.png" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="itemCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Item Code (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="SKU-12345" {...field} className="font-code" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" size="lg">
              <Save className="mr-2 h-5 w-5" />
              {initialData ? 'Save Changes' : 'Create Item'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
