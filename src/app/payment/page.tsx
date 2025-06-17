"use client";

import { AppHeader } from '@/components/pos/AppHeader';
import { BillPreview } from '@/components/pos/BillPreview';
import { Button } from '@/components/ui/button';
import { usePos } from '@/context/PosContext';
import { useRouter } from 'next/navigation';
import { Printer, ShoppingBag, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useEffect } from 'react';


export default function PaymentPage() {
  const { completeSale, cart, formatCurrency } = usePos();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (cart.length === 0) {
      toast({
        title: "Cart is Empty",
        description: "Redirecting to main page as there's nothing to pay for.",
        variant: "default"
      });
      router.push('/');
    }
  }, [cart, router, toast]);


  const handlePrintAndComplete = () => {
    const saleId = completeSale(); // This also clears the cart and adds to sales history
    if (saleId) {
      // Add a brief delay for the print dialog to appear naturally before navigation
      // Using toast to inform user print is initiated
      toast({
        title: "Printing Bill",
        description: `Sale ${saleId} completed. Your bill is being prepared for printing.`,
        duration: 3000, 
      });
      
      // Trigger browser print
      window.print();
      
      // Navigate back to home page after print dialog is likely handled
      // Could also use a promise or event listener for print completion if supported and needed
      setTimeout(() => {
        router.push('/');
      }, 500); // Short delay to allow print dialog to appear.
    } else {
       toast({
        variant: "destructive",
        title: "Sale Failed",
        description: "Could not complete the sale. Please check your cart.",
      });
    }
  };

  if (cart.length === 0) {
     return (
      <div className="flex flex-col min-h-screen">
        <AppHeader />
        <main className="flex-grow container mx-auto px-4 py-8 flex flex-col items-center justify-center">
          <ShoppingBag className="w-24 h-24 text-muted-foreground mb-4" />
          <h2 className="text-2xl font-headline mb-2">Cart is Empty</h2>
          <p className="text-muted-foreground mb-6">There are no items to process for payment.</p>
          <Button onClick={() => router.push('/')}>Back to Shopping</Button>
        </main>
      </div>
    );
  }

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const taxRate = 0.08;
  const taxAmount = totalAmount * taxRate;
  const finalTotal = totalAmount + taxAmount;


  return (
    <div className="flex flex-col min-h-screen bg-muted/20">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="flex flex-col items-center space-y-8">
          <BillPreview />
          <div className="w-full max-w-2xl p-6 bg-card rounded-lg shadow-lg">
            <div className="flex justify-between items-center mb-4">
                <span className="text-xl font-semibold">Total Due:</span>
                <span className="text-3xl font-bold text-primary">{formatCurrency(finalTotal)}</span>
            </div>
            <Button 
              onClick={handlePrintAndComplete} 
              className="w-full print-button-class" 
              size="lg"
              aria-label="Confirm Payment and Print Bill"
            >
              <CheckCircle className="mr-2 h-6 w-6" /> Confirm Payment & Print Bill
            </Button>
             <p className="text-xs text-muted-foreground mt-4 text-center">
              Clicking "Confirm Payment & Print Bill" will finalize the sale and open your system's print dialog.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
