"use client";

import { AppHeader } from '@/components/pos/AppHeader';
import { ItemForm } from '@/components/pos/ItemForm';

export default function NewItemPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <ItemForm />
      </main>
    </div>
  );
}
