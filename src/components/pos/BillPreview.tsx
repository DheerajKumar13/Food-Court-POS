
"use client";

import { usePos } from '@/context/PosContext';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Printer } from 'lucide-react';
import { useState, useEffect } from 'react';
import QRCode from 'qrcode';

const DEFAULT_UPI_ID_PLACEHOLDER = 'your-upi-id@example';

export function BillPreview() {
  const { cart, formatCurrency, getActiveSaleName, companyName, companyAddress, isTaxEnabled, taxRate, upiId } = usePos();
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [currentISTDate, setCurrentISTDate] = useState<string>('');
  
  const itemsToDisplay = cart; 
  const activeSaleDisplayName = getActiveSaleName(); 

  const subtotal = itemsToDisplay.reduce((sum, item) => sum + item.price * item.quantity, 0);
  
  let taxAmount = 0;
  if (isTaxEnabled) {
    taxAmount = subtotal * taxRate;
  }
  const totalAmount = subtotal + taxAmount;

  useEffect(() => {
    setCurrentISTDate(new Date().toLocaleString('en-IN', { 
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short'
    }));

    if (totalAmount > 0 && upiId && upiId !== DEFAULT_UPI_ID_PLACEHOLDER) {
      const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(companyName)}&am=${totalAmount.toFixed(2)}&cu=INR&tn=Order%20${encodeURIComponent(activeSaleDisplayName)}`;

      QRCode.toDataURL(upiUrl, { width: 128, margin: 1 })
        .then(setQrCodeUrl)
        .catch(err => {
          console.error('Failed to generate QR code:', err);
          setQrCodeUrl(null);
        });
    } else {
        setQrCodeUrl(null);
    }
  }, [totalAmount, upiId, companyName, activeSaleDisplayName]);

  if (itemsToDisplay.length === 0) {
    return (
      <Card className="w-full max-w-lg mx-auto">
        <CardHeader>
          <div className="text-center text-primary font-bold">No Items in Order {activeSaleDisplayName}</div>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground text-sm">Your current order is empty.</p>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card className="w-full max-w-2xl mx-auto shadow-2xl print-container">
      <CardHeader className="text-center p-4 print:p-2 print:bg-white border-b-0">
        <div className="flex items-center justify-center mb-0">
          <Printer className="h-8 w-8 text-primary mr-2 print:hidden" />
           <h1 className="text-2xl font-headline font-bold text-primary print:text-black">{companyName}</h1>
        </div>
        <p className="text-sm text-muted-foreground whitespace-pre-line print:text-[8pt] print:text-black print:leading-tight">{companyAddress}</p>
        <div className="mt-1 text-sm text-muted-foreground print:text-[8pt] print:text-black">
          <p>Order: {activeSaleDisplayName}</p>
          <p>Date: {currentISTDate}</p>
        </div>
      </CardHeader>
      
      <CardContent className="p-4 print:p-0">
        <div className="print-table-wrapper">
          <Table className="print-table">
            <TableHeader>
              <TableRow className="print:border-y print:border-dashed print:border-black">
                <TableHead className="col-item print:text-black">Item</TableHead>
                <TableHead className="text-center col-qty print:text-black">Qty</TableHead>
                <TableHead className="text-right col-price print:text-black">Price</TableHead>
                <TableHead className="text-right col-total print:text-black">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {itemsToDisplay.map((item) => (
                <TableRow key={item.id} className="hover:bg-muted/10 border-b-0">
                  <TableCell className="col-item print:py-1">
                    <div className="flex flex-col">
                      <span className="font-medium print:text-[9pt] leading-tight print:text-black">{item.name}</span>
                      {item.itemCode && <span className="text-[10px] print:text-[7pt] text-muted-foreground font-code print:text-black whitespace-nowrap"># {item.itemCode}</span>}
                    </div>
                  </TableCell>
                  <TableCell className="text-center col-qty print:py-1 print:text-[9pt] print:text-black">
                    <span className="num-font">{item.quantity}</span>
                  </TableCell>
                  <TableCell className="text-right col-price print:py-1 print:text-[9pt] print:text-black">
                    <span className="num-font">{formatCurrency(item.price)}</span>
                  </TableCell>
                  <TableCell className="text-right col-total print:py-1 font-semibold print:text-[9pt] print:text-black">
                    <span className="num-font">{formatCurrency(item.price * item.quantity)}</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        
        <div className="space-y-1 text-sm totals-section print:mt-1 print:pt-1 print:border-t print:border-dashed print:border-black print:text-black">
          {isTaxEnabled && (
            <div className="flex justify-between print:text-[8pt] print:px-1">
              <span>Subtotal:</span>
              <span className="num-font">{formatCurrency(subtotal)}</span>
            </div>
          )}
          {isTaxEnabled && (
            <div className="flex justify-between print:text-[8pt] print:px-1">
              <span>Tax ({(taxRate * 100).toFixed(2)}%):</span>
              <span className="num-font">{formatCurrency(taxAmount)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-lg text-primary total-amount-row print:text-[11pt] print:mt-1 print:pt-1 print:border-t print:border-black print:text-black print:px-1">
            <span>Total Amount:</span>
            <span className="num-font">{formatCurrency(totalAmount)}</span>
          </div>
        </div>
      </CardContent>
      
      <CardFooter className="flex flex-col items-center justify-center text-xs text-muted-foreground p-4 print:p-2 border-t print:border-dashed print:border-black print-footer print:text-black">
        {qrCodeUrl && (
          <div className="mb-1 qr-code-container text-center">
            <img src={qrCodeUrl} alt="Scan to Pay" className="mx-auto h-20 w-20" />
            <p className="mt-1 print:text-[7pt] print:font-bold">Scan to Pay UPI</p>
          </div>
        )}
        <p className="print:text-[8pt] font-medium">Thank you for your purchase!</p>
      </CardFooter>

      <style jsx global>{`
        @media print {
          body {
            background: #fff !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          @page {
            size: 80mm auto;
            margin: 0;
          }
          .print-container {
            width: 76mm !important; 
            margin: 0 auto !important;
            padding: 0 2% !important; /* 2% side margins as requested */
            box-shadow: none !important;
            border: none !important;
            background: #fff !important;
            color: #000 !important;
            box-sizing: border-box !important;
            min-height: auto !important;
          }
          
          .num-font {
            font-family: 'Inter', 'Arial', sans-serif !important;
            white-space: nowrap !important;
            font-variant-numeric: tabular-nums;
          }

          .print-table {
            width: 100% !important;
            border-collapse: collapse !important;
            table-layout: fixed !important; 
          }

          /* Dedicated spaces for each column to prevent overlapping */
          .col-item { width: 38% !important; text-align: left !important; }
          .col-qty  { width: 10% !important; text-align: center !important; }
          .col-price { width: 26% !important; text-align: right !important; padding-left: 2px !important; }
          .col-total { width: 26% !important; text-align: right !important; padding-left: 2px !important; }
          
          .print-container th, .print-container td {
            padding: 2px 0 !important;
            border: none !important;
            vertical-align: top !important;
            overflow: visible !important;
          }

          .print-container h1 { 
            font-size: 14pt !important; 
            line-height: 1; 
            margin-bottom: 2px;
            font-family: 'Playfair Display', serif !important;
          }

          .total-amount-row {
            font-family: 'Playfair Display', serif !important;
          }

          .print-container p { margin: 0 !important; line-height: 1.1; }
          .print-container .qr-code-container img { width: 48px !important; height: 48px !important; }
          
          .print-container [class*="Separator"], 
          button, 
          .Printer,
          [role="separator"] { 
            display: none !important; 
          }
          
          .print-table-wrapper { width: 100% !important; overflow: hidden !important; }
          .totals-section { width: 100% !important; margin-top: 4px; }
        }
      `}</style>
    </Card>
  );
}
