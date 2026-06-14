
"use client";

import { usePos } from '@/context/PosContext';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Printer, Hash } from 'lucide-react';
import { useState, useEffect } from 'react';
import QRCode from 'qrcode';

const DEFAULT_UPI_ID_PLACEHOLDER = 'your-upi-id@example';

export function BillPreview() {
  const { cart, formatCurrency, getActiveSaleName, companyName, companyAddress, isTaxEnabled, taxRate, upiId } = usePos();
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [currentISTDate, setCurrentISTDate] = useState<string>('');
  
  const itemsToDisplay = cart; 
  const activeSaleDisplayName = getActiveSaleName(); 
  const currentSaleDisplayId = activeSaleDisplayName; 

  const subtotal = itemsToDisplay.reduce((sum, item) => sum + item.price * item.quantity, 0);
  
  let taxAmount = 0;
  if (isTaxEnabled) {
    taxAmount = subtotal * taxRate;
  }
  const totalAmount = subtotal + taxAmount;

  useEffect(() => {
    // Set formatted IST date on client mount
    setCurrentISTDate(new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }));

    if (totalAmount > 0 && upiId && upiId !== DEFAULT_UPI_ID_PLACEHOLDER) {
      const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(companyName)}&am=${totalAmount.toFixed(2)}&cu=INR&tn=Order%20${encodeURIComponent(currentSaleDisplayId)}`;

      QRCode.toDataURL(upiUrl, { width: 128, margin: 1 })
        .then(setQrCodeUrl)
        .catch(err => {
          console.error('Failed to generate QR code:', err);
          setQrCodeUrl(null);
        });
    } else {
        setQrCodeUrl(null);
    }
  }, [totalAmount, formatCurrency, upiId, companyName, currentSaleDisplayId]);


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
      <CardHeader className="text-center bg-muted/20 p-6 print:bg-white">
        <div className="flex items-center justify-center mb-2">
          <Printer className="h-10 w-10 text-primary mr-3" />
           <h1 className="text-3xl font-headline font-bold text-primary">{companyName}</h1>
        </div>
        <p className="text-sm text-muted-foreground whitespace-pre-line">{companyAddress}</p>
        <p className="text-sm text-muted-foreground mt-2">Order: {activeSaleDisplayName}</p>
        <p className="text-xs text-muted-foreground mt-1">Date: {currentISTDate} (IST)</p>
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
          {isTaxEnabled && (
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
          )}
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
      <CardFooter className="flex flex-col items-center justify-center text-xs text-muted-foreground p-6 border-t print-footer">
        {qrCodeUrl && (
          <div className="mb-4 qr-code-container text-center">
            <img src={qrCodeUrl} alt="UPI Payment QR Code" className="mx-auto" />
            <p className="mt-1">Scan to Pay</p>
          </div>
        )}
        Thank you for your purchase!
      </CardFooter>
      <style jsx global>{`
        @media print {
          body {
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: 80mm;
            margin: 0;
          }
          .print-container {
            width: 76mm !important;
            min-height: 100vh;
            padding: 2mm !important;
            font-family: 'Courier New', monospace !important;
            font-size: 9pt !important;
            color: #000 !important;
            box-shadow: none !important;
            border: none !important;
            background: #fff !important;
          }
          .print-container .scroll-area-for-print,
          .print-container .scroll-area-for-print > div[data-radix-scroll-area-viewport] {
            height: auto !important;
            overflow: visible !important;
          }
          .print-container [class*="ScrollBar"] {
            display: none !important;
          }
          .print-container .CardHeader {
             text-align: center !important;
             padding: 0 0 10px 0 !important;
             border-bottom: 1px dashed #000 !important;
             background: #fff !important;
          }
          .print-container .CardHeader .flex {
              justify-content: center !important;
          }
          .print-container h1 {
            font-size: 14pt !important;
            font-weight: 700 !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .print-container p {
              margin: 1px 0 !important;
              font-size: 8pt !important;
          }
          .print-container .text-muted-foreground {
              color: #333 !important;
          }
          .print-container .item-col { width: 45%; text-align: left; padding-right: 5px; }
          .print-container .qty-col { width: 10%; text-align: center; }
          .print-container .price-col { width: 20%; text-align: right; }
          .print-container .total-col { width: 25%; text-align: right; }
          .print-container .font-code { font-size: 7pt !important; }
          .print-container table {
            width: 100% !important;
            border-collapse: collapse !important;
            margin-top: 10px !important;
          }
          .print-container th, .print-container td {
            padding: 3px 1px !important;
            font-size: 9pt !important;
            vertical-align: top !important;
            word-break: break-all;
          }
          .print-container thead tr {
            border-top: 1px dashed #000 !important;
            border-bottom: 1px dashed #000 !important;
          }
          .print-container .totals-section {
            margin-top: 10px !important;
            padding-top: 5px !important;
            border-top: 1px dashed #000 !important;
          }
           .print-container .totals-section .font-bold {
              font-size: 11pt !important;
           }
          .print-container .print-footer {
              text-align: center !important;
              margin-top: 15px !important;
              padding-top: 5px !important;
              font-size: 8pt !important;
              border-top: 1px dashed #000 !important;
          }
          .print-container .qr-code-container img {
            width: 96px !important;
            height: 96px !important;
            display: block;
            margin: 0 auto;
          }
          .print-container,
          .print-container [class*="Card"], 
          .print-container .hover\\:bg-muted\\/10:hover {
            background-color: #fff !important;
          }
          .print-container [class*="Card"] {
              border: none !important; 
              box-shadow: none !important; 
              border-radius: 0 !important; 
              padding: 0 !important;
          }
          .print-container [class*="CardContent"] { padding: 0 !important; }
          .print-container [class*="CardFooter"] { padding: 0 !important; }
          .print-container hr, .print-container [class*="Separator"] { display: none !important; }
          .print-container [class*="text-primary"] { color: #000 !important; }
        }
      `}</style>
    </Card>
  );
}
