
"use client";

import { usePos } from '@/context/PosContext';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Printer, Hash } from 'lucide-react';
import Image from 'next/image';

export function BillPreview() {
  const { cart, formatCurrency, getActiveSaleName, activeSaleId } = usePos(); 
  
  const itemsToDisplay = cart; // Cart now reflects the active sale's items
  const currentSaleDisplayId = activeSaleId ? activeSaleId.split('-').pop() : `PENDING-${new Date().getTime().toString().slice(-6)}`;
  const activeSaleDisplayName = getActiveSaleName();

  const subtotal = itemsToDisplay.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const taxRate = 0.08; 
  const taxAmount = subtotal * taxRate;
  const totalAmount = subtotal + taxAmount;

  if (itemsToDisplay.length === 0) {
    return (
      <Card className="w-full max-w-lg mx-auto">
        <CardHeader>
          <CardTitle className="text-center text-primary">No Items in {activeSaleDisplayName}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground">Your current sale is empty. Add items to preview the bill.</p>
        </CardContent>
      </Card>
    );
  }
  
  const getImageHint = (itemName: string) => {
    if (itemName.toLowerCase().includes('laptop')) return 'laptop computer';
    return 'product item';
  }


  return (
    <Card className="w-full max-w-2xl mx-auto shadow-2xl print-container">
      <CardHeader className="text-center bg-muted/20 p-6">
        <div className="flex items-center justify-center mb-2">
          <Printer className="h-10 w-10 text-primary mr-3" />
          <h1 className="text-3xl font-headline font-bold text-primary">LorvenPOS</h1>
        </div>
        <p className="text-sm text-muted-foreground">Sale Receipt for: {activeSaleDisplayName}</p>
        <p className="text-xs text-muted-foreground mt-1">Date: {new Date().toLocaleString()}</p>
        <p className="text-xs text-muted-foreground">Sale ID (short): {currentSaleDisplayId}</p>
      </CardHeader>
      <CardContent className="p-6">
        <ScrollArea className="h-[300px] mb-4 pr-3">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px] hidden sm:table-cell">Image</TableHead>
                <TableHead>Item</TableHead>
                <TableHead className="text-center">Qty</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {itemsToDisplay.map((item) => (
                <TableRow key={item.id} className="hover:bg-muted/10">
                  <TableCell className="hidden sm:table-cell p-1">
                    {item.imageUrl && (
                       <div className="relative w-12 h-12 rounded overflow-hidden">
                        <Image src={item.imageUrl} alt={item.name} fill sizes="48px" className="object-cover" data-ai-hint={getImageHint(item.name)}/>
                       </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="font-medium">{item.name}</span>
                    {item.itemCode && <div className="text-xs text-muted-foreground font-code flex items-center"><Hash size={12} className="mr-1"/>{item.itemCode}</div>}
                  </TableCell>
                  <TableCell className="text-center">{item.quantity}</TableCell>
                  <TableCell className="text-right">{formatCurrency(item.price)}</TableCell>
                  <TableCell className="text-right font-semibold">{formatCurrency(item.price * item.quantity)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <ScrollBar orientation="vertical" />
        </ScrollArea>
        <Separator className="my-4" />
        <div className="space-y-1 text-sm">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Tax ({ (taxRate * 100).toFixed(0) }%):</span>
            <span>{formatCurrency(taxAmount)}</span>
          </div>
          <Separator className="my-2" />
          <div className="flex justify-between font-bold text-lg text-primary">
            <span>Total Amount:</span>
            <span>{formatCurrency(totalAmount)}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="text-center text-xs text-muted-foreground p-6 border-t">
        Thank you for your purchase!
      </CardFooter>
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-container, .print-container * {
            visibility: visible;
          }
          .print-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            max-width: 100%;
            box-shadow: none !important;
            border: none !important;
          }
          .print-container ::-webkit-scrollbar {
            display: none;
          }
          .print-container [class*="ScrollArea"] {
             height: auto !important; 
             overflow: visible !important;
          }
          .print-container button:not(.print-button-class) { 
            display: none !important;
          }
        }
      `}</style>
    </Card>
  );
}
