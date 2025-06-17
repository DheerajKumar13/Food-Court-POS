"use client";

import { AppHeader } from '@/components/pos/AppHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { usePos } from '@/context/PosContext';
import { BarChart3, DollarSign, FileText, ShoppingBag } from 'lucide-react';

export default function SalesReportPage() {
  const { salesHistory, formatCurrency } = usePos();

  const totalRevenue = salesHistory.reduce((sum, sale) => sum + sale.totalAmount, 0);
  const totalSalesCount = salesHistory.length;
  const averageSaleValue = totalSalesCount > 0 ? totalRevenue / totalSalesCount : 0;

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-headline text-primary flex items-center">
              <BarChart3 className="mr-2 h-6 w-6" />
              Sales Report
            </CardTitle>
            <CardDescription>
              Overview of all completed sales transactions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
                  <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalSalesCount}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average Sale Value</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(averageSaleValue)}</div>
                </CardContent>
              </Card>
            </div>

            <h3 className="text-xl font-semibold mb-4">Sales History</h3>
            {salesHistory.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <FileText className="mx-auto h-12 w-12 mb-4" />
                <p className="text-lg font-semibold">No sales recorded yet.</p>
                <p>Complete some sales to see them appear here.</p>
              </div>
            ) : (
              <ScrollArea className="h-[400px] border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[150px]">Sale ID</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-center">Items</TableHead>
                      <TableHead className="text-right">Total Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {salesHistory.map((sale) => (
                      <TableRow key={sale.id} className="hover:bg-muted/10">
                        <TableCell className="font-medium font-code">{sale.id}</TableCell>
                        <TableCell>{new Date(sale.date).toLocaleString()}</TableCell>
                        <TableCell className="text-center">{sale.items.reduce((sum, item) => sum + item.quantity, 0)}</TableCell>
                        <TableCell className="text-right font-semibold">{formatCurrency(sale.totalAmount)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <ScrollBar orientation="vertical" />
              </ScrollArea>
            )}
          </CardContent>
           <CardFooter className="text-sm text-muted-foreground pt-4 border-t">
            Report generated on: {new Date().toLocaleDateString()}
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
