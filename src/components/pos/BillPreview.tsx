
"use client";

import { usePos } from '@/context/PosContext';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Printer, Hash } from 'lucide-react';

export function BillPreview() {
  const { cart, formatCurrency, getActiveSaleName, companyName, companyAddress, isTaxEnabled, taxRate } = usePos(); 
  
  const itemsToDisplay = cart; 
  const activeSaleDisplayName = getActiveSaleName(); 
  const currentSaleDisplayId = activeSaleDisplayName; 

  const subtotal = itemsToDisplay.reduce((sum, item) => sum + item.price * item.quantity, 0);
  
  let taxAmount = 0;
  if (isTaxEnabled) {
    taxAmount = subtotal * taxRate;
  }
  const totalAmount = subtotal + taxAmount;

  if (itemsToDisplay.length === 0) {
    return (
      <Card className="w-full max-w-lg mx-auto">
        <CardHeader>
          <CardTitle className="text-center text-primary">No Items in Order {activeSaleDisplayName}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground">Your current order is empty. Add items to preview the bill.</p>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card className="w-full max-w-2xl mx-auto shadow-2xl print-container">
      <CardHeader className="text-center bg-muted/20 p-6">
        <div className="flex items-center justify-center mb-2">
          <Printer className="h-10 w-10 text-primary mr-3" />
           <h1 className="text-3xl font-headline font-bold text-primary">{companyName}</h1>
        </div>
        <p className="text-sm text-muted-foreground whitespace-pre-line">{companyAddress}</p>
        <p className="text-sm text-muted-foreground mt-2">Order: {activeSaleDisplayName}</p>
        <p className="text-xs text-muted-foreground mt-1">Date: {new Date().toLocaleString()}</p>
        <p className="text-xs text-muted-foreground">Order ID (Ref): {currentSaleDisplayId}</p>
      </CardHeader>
      <CardContent className="p-6">
        <ScrollArea className="h-[300px] mb-4 pr-3 scroll-area-for-print">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="item-col">Item</TableHead>
                <TableHead className="text-center qty-col">Qty</TableHead>
                <TableHead className="text-right price-col">Price</TableHead>
                <TableHead className="text-right total-col">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {itemsToDisplay.map((item) => (
                <TableRow key={item.id} className="hover:bg-muted/10">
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
        <div className="space-y-1 text-sm totals-section">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          {isTaxEnabled && (
            <div className="flex justify-between">
              <span>Tax ({ (taxRate * 100).toFixed(2) }%):</span>
              <span>{formatCurrency(taxAmount)}</span>
            </div>
          )}
          <Separator className="my-2" />
          <div className="flex justify-between font-bold text-lg text-primary">
            <span>Total Amount:</span>
            <span>{formatCurrency(totalAmount)}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="text-center text-xs text-muted-foreground p-6 border-t print-footer">
        Thank you for your purchase!
      </CardFooter>
      <style jsx global>{`
        @media print {
          /* General page setup */
          body, html {
            background: #fff;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          body > *:not(.print-container) {
            display: none !important;
          }
          .print-container, .print-container * {
            visibility: visible;
          }

          /* 80mm Receipt layout */
          @page {
            size: 80mm;
            margin: 0;
          }
          .print-container {
            position: absolute;
            left: 0mm;
            top: 0mm;
            width: 76mm; 
            padding: 2mm; 
            font-family: 'Courier New', monospace; 
            font-size: 9pt; 
            color: #000;
            box-shadow: none !important;
            border: none !important;
            background: #fff !important;
          }

          /* CRITICAL: Force ScrollArea content to be visible */
          .print-container .scroll-area-for-print,
          .print-container .scroll-area-for-print > div[data-radix-scroll-area-viewport] {
            height: auto !important;
            overflow: visible !important;
          }
          .print-container [class*="ScrollBar"] {
            display: none !important;
          }
          
          /* Header styling */
          .print-container .CardHeader, .print-container .CardHeader * {
             text-align: center !important;
          }
          .print-container .CardHeader .flex {
              justify-content: center !important;
          }
          .print-container h1 {
            font-size: 14pt;
            font-weight: 700;
            margin: 0;
            padding: 0;
            font-family: 'Helvetica', sans-serif;
          }
          .print-container p {
              margin: 1px 0;
              font-size: 8pt;
          }
          .print-container .text-muted-foreground {
              color: #333 !important;
          }
          .print-container .whitespace-pre-line {
              white-space: pre-line;
          }
          
          /* Table column widths */
          .print-container th.item-col, .print-container td:first-child { width: 50%; text-align: left; vertical-align: top; }
          .print-container th.qty-col, .print-container td:nth-child(2) { width: 10%; text-align: center; vertical-align: top; }
          .print-container th.price-col, .print-container td:nth-child(3) { width: 20%; text-align: right; vertical-align: top; }
          .print-container th.total-col, .print-container td:nth-child(4) { width: 20%; text-align: right; vertical-align: top; }
          .print-container .font-code { font-size: 7pt; }

          /* Table general styling */
          .print-container table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
          }
          .print-container th, .print-container td {
            padding: 3px 1px;
            font-size: 9pt;
          }
          .print-container thead tr {
            border-top: 1px dashed #000;
            border-bottom: 1px dashed #000;
          }
          .print-container tbody tr {
            border-bottom: 1px solid #eee;
          }

          /* Totals section */
          .print-container .totals-section {
            margin-top: 10px;
            padding-top: 5px;
            border-top: 1px dashed #000;
          }
          .print-container .totals-section > div {
              display: flex;
              justify-content: space-between;
              padding: 1px 0;
          }
           .print-container .totals-section .font-bold {
              font-size: 11pt;
           }

          /* Footer */
          .print-container .print-footer {
              text-align: center;
              margin-top: 15px;
              padding-top: 5px;
              font-size: 8pt;
              border-top: 1px dashed #000;
          }

          /* Remove card/unnecessary on-screen styling */
          .print-container [class*="Card"] {
              border: none; box-shadow: none; border-radius: 0; padding: 0; background: #fff;
          }
          .print-container [class*="CardHeader"] {
              padding: 0 0 10px 0; border-bottom: 1px dashed #000; background: transparent;
          }
          .print-container [class*="CardContent"] { padding: 0; }
          .print-container [class*="CardFooter"] { padding: 0; }
          .print-container hr, .print-container [class*="Separator"] { display: none; }
          .print-container [class*="text-primary"] { color: #000 !important; }
        }
      `}</style>
    </Card>
  );
}
