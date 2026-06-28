
"use client";

import { useEffect, useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { usePos } from '@/context/PosContext';
import type { Item } from '@/types';
import { useRouter } from 'next/navigation';
import { PackagePlus, Save, Edit, Upload, Image as ImageIcon, X, AlertCircle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useToast } from "@/hooks/use-toast";
import Image from 'next/image';

const itemSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  description: z.string().optional(),
  category: z.string().min(1, { message: "Please select a category." }),
  price: z.coerce.number().min(0.01, { message: "Price must be greater than 0." }),
  imageUrl: z.string().optional().or(z.literal('')),
  itemCode: z.string().optional(),
});

type ItemFormData = z.infer<typeof itemSchema>;

interface ItemFormProps {
  initialData?: Item;
  onSubmitSuccess?: () => void;
  formId?: string;
  showSubmitButton?: boolean;
}

export function ItemForm({ initialData, onSubmitSuccess, formId, showSubmitButton = true }: ItemFormProps) {
  const { categories, addItemToContext, editItemInContext } = usePos();
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [imagePreview, setImagePreview] = useState<string | null>(initialData?.imageUrl || null);

  const form = useForm<ItemFormData>({
    resolver: zodResolver(itemSchema),
    defaultValues: initialData ? {
      name: initialData.name,
      description: initialData.description || '',
      category: initialData.category,
      price: initialData.price,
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
  
  useEffect(() => {
    if (initialData) {
      form.reset({
        name: initialData.name,
        description: initialData.description || '',
        category: initialData.category,
        price: initialData.price,
        imageUrl: initialData.imageUrl || '',
        itemCode: initialData.itemCode || '',
      });
      setImagePreview(initialData.imageUrl || null);
    }
  }, [initialData, form]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast({
        variant: "destructive",
        title: "File too large",
        description: "Please select an image smaller than 2MB to ensure good performance.",
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setImagePreview(base64String);
      form.setValue('imageUrl', base64String);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImagePreview(null);
    form.setValue('imageUrl', '');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onSubmit = (data: ItemFormData) => {
    const itemData = {
      name: data.name,
      description: data.description,
      category: data.category,
      price: data.price,
      imageUrl: data.imageUrl,
      itemCode: data.itemCode,
    };

    if (initialData) {
      const updatedItem: Item = {
        ...initialData,
        ...itemData,
      };
      editItemInContext(updatedItem);
    } else {
      const newItem: Item = {
        id: uuidv4(),
        ...itemData,
      };
      addItemToContext(newItem);
    }
    
    if (onSubmitSuccess) {
      onSubmitSuccess();
    } else {
      router.push(initialData ? '/inventory' : '/');
    }
  };

  return (
    <Card className="max-w-2xl mx-auto shadow-none border-0">
      <CardHeader className="px-0">
        <CardTitle className="text-2xl font-headline text-primary flex items-center">
          {initialData ? <Edit className="mr-2 h-6 w-6" /> : <PackagePlus className="mr-2 h-6 w-6" />}
          {initialData ? 'Edit Item' : 'Create New Item'}
        </CardTitle>
        <CardDescription>
          {initialData ? 'Update the details of the existing item.' : 'Fill in the details to add a new item to your inventory.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <Form {...form}>
          <form id={formId} onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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

            <div className="space-y-4 p-4 border rounded-lg bg-muted/20">
              <FormLabel>Product Image</FormLabel>
              <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                <div className="h-32 w-32 rounded-lg border-2 border-dashed flex items-center justify-center relative overflow-hidden bg-background">
                  {imagePreview ? (
                    <>
                      <img src={imagePreview} alt="Preview" className="h-full w-full object-cover" />
                      <Button 
                        type="button" 
                        variant="destructive" 
                        size="icon" 
                        className="absolute top-1 right-1 h-6 w-6 rounded-full"
                        onClick={removeImage}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </>
                  ) : (
                    <div className="text-muted-foreground flex flex-col items-center">
                      <ImageIcon className="h-8 w-8 mb-1 opacity-20" />
                      <span className="text-[10px]">No Image</span>
                    </div>
                  )}
                </div>
                
                <div className="flex-grow space-y-3 w-full">
                  <div className="flex gap-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-grow"
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      Select from Local Files
                    </Button>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileChange} 
                      accept="image/*" 
                      className="hidden" 
                    />
                  </div>
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-muted px-2 text-muted-foreground">Or Use URL</span>
                    </div>
                  </div>
                  <FormField
                    control={form.control}
                    name="imageUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input 
                            placeholder="https://example.com/image.jpg" 
                            {...field} 
                            onChange={(e) => {
                              field.onChange(e);
                              setImagePreview(e.target.value);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    Recommended: Square images, max 2MB.
                  </p>
                </div>
              </div>
            </div>

            <FormField
              control={form.control}
              name="itemCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Item Code</FormLabel>
                  <FormControl>
                    <Input placeholder="SKU-12345" {...field} className="font-code" />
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
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Short item description..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {showSubmitButton && (
              <Button type="submit" className="w-full" size="lg">
                <Save className="mr-2 h-5 w-5" />
                {initialData ? 'Save Changes' : 'Create Item'}
              </Button>
            )}
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
