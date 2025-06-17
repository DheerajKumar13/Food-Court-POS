
"use client";

import { AppHeader } from '@/components/pos/AppHeader';
import { CategoryForm } from '@/components/pos/CategoryForm';

export default function NewCategoryPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <CategoryForm />
      </main>
    </div>
  );
}
