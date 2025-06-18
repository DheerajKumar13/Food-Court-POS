
"use client";

import { useState, useMemo, useEffect } from 'react';
import { format } from 'date-fns';
import { AppHeader } from '@/components/pos/AppHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { usePos } from '@/context/PosContext';
import { Button } from '@/components/ui/button';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { BarChart3, FileText, ShoppingBag, Download, CalendarDays, XCircle, BarChartHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ClientFormattedDate } from '@/components/utils/ClientFormattedDate';

export default function SalesReportPage() {
  const { salesHistory, formatCurrency, categories } = usePos();
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [isStartDatePickerOpen, setStartDatePickerOpen] = useState(false);
  const [isEndDatePickerOpen, setEndDatePickerOpen] = useState(false);
  const [generationTime, setGenerationTime] = useState<string | null>(null);

  useEffect(() => {
    setGenerationTime(new Date().toISOString());
  }, []);

  const filteredSales = useMemo(() => {
    return salesHistory.filter(sale => {
      const saleDate = new Date(sale.date);
      if (startDate) {
        const startOfDayStartDate = new Date(startDate);
        startOfDayStartDate.setHours(0, 0, 0, 0);
        if (saleDate < startOfDayStartDate) {
          return false;
        }
      }
      if (endDate) {
        const endOfDayEndDate = new Date(endDate);
        endOfDayEndDate.setHours(23, 59, 59, 999);
        if (saleDate > endOfDayEndDate) {
          return false;
        }
      }
      return true;
    });
  }, [salesHistory, startDate, endDate]);

  const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  const totalSalesCount = filteredSales.length;
  const averageSaleValue = totalSalesCount > 0 ? totalRevenue / totalSalesCount : 0;

  const categoryPerformance = useMemo(() => {
    if (!filteredSales.length || !categories.length) {
      return [];
    }

    const salesByCategoryId: Record<string, { name: string; totalAmount: number; itemCount: number }> = {};

    filteredSales.forEach(sale => {
      sale.items.forEach(cartItem => {
        const category = categories.find(c => c.id === cartItem.category);
        if (category) {
          if (!salesByCategoryId[category.id]) {
            salesByCategoryId[category.id] = { name: category.name, totalAmount: 0, itemCount: 0 };
          }
          salesByCategoryId[category.id].totalAmount += cartItem.price * cartItem.quantity;
          salesByCategoryId[category.id].itemCount += cartItem.quantity;
        }
      });
    });

    return Object.values(salesByCategoryId)
      .sort((a, b) => b.totalAmount - a.totalAmount);

  }, [filteredSales, categories]);


  const handleExportToCSV = () => {
    if (filteredSales.length === 0 && categoryPerformance.length === 0) {
      alert("No data to export for the selected period.");
      return;
    }

    const csvRows: string[] = ['"Sales Report"'];

    if (startDate || endDate) {
      let period = "Report Period: ";
      if (startDate) period += `From ${format(startDate, 'yyyy-MM-dd')}`;
      if (startDate && endDate) period += " ";
      if (endDate) period += `To ${format(endDate, 'yyyy-MM-dd')}`;
      csvRows.push(`"${period}"`);
    }
    csvRows.push(''); // Empty line

    // Sales History
    csvRows.push('"Sales History"');
    const salesHeaders = ["Sale ID", "Date", "Time", "Total Items Sold", "Total Amount (INR)"];
    csvRows.push(salesHeaders.join(','));

    if (filteredSales.length > 0) {
      filteredSales.forEach(sale => {
        const saleDate = new Date(sale.date);
        const formattedDate = format(saleDate, 'yyyy-MM-dd');
        const formattedTime = format(saleDate, 'HH:mm:ss');
        const totalItemsQuantity = sale.items.reduce((sum, item) => sum + item.quantity, 0);
        csvRows.push([
          `"${sale.id.replace(/"/g, '""')}"`, 
          formattedDate,
          formattedTime,
          totalItemsQuantity,
          sale.totalAmount.toFixed(2)
        ].join(','));
      });
    } else {
      csvRows.push('"No sales data for this period."');
    }
    csvRows.push(''); // Empty line
    csvRows.push(''); // Empty line

    // Category Performance
    csvRows.push('"Category Performance"');
    const categoryHeaders = ["Rank", "Category", "Items Sold", "Total Revenue (INR)"];
    csvRows.push(categoryHeaders.join(','));

    if (categoryPerformance.length > 0) {
      categoryPerformance.forEach((catPerf, index) => {
        csvRows.push([
          index + 1,
          `"${catPerf.name.replace(/"/g, '""')}"`,
          catPerf.itemCount,
          catPerf.totalAmount.toFixed(2)
        ].join(','));
      });
    } else {
      csvRows.push('"No category performance data for this period."');
    }

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      const baseFilename = 'sales_report';
      const dateSuffix = startDate && endDate
        ? `_${format(startDate, 'yyyyMMdd')}_to_${format(endDate, 'yyyyMMdd')}`
        : startDate
        ? `_from_${format(startDate, 'yyyyMMdd')}`
        : endDate
        ? `_up_to_${format(endDate, 'yyyyMMdd')}`
        : '_all_time';
      link.setAttribute("download", `${baseFilename}${dateSuffix}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const clearFilters = () => {
    setStartDate(undefined);
    setEndDate(undefined);
  };
  
  const hasActiveFilters = startDate || endDate;
  const noDataToExport = filteredSales.length === 0 && categoryPerformance.length === 0;


  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <Card className="shadow-xl">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle className="text-2xl font-headline text-primary flex items-center">
                  <BarChart3 className="mr-2 h-6 w-6" />
                  Sales Report
                </CardTitle>
                <CardDescription>
                  Overview of completed sales transactions. {hasActiveFilters ? "Filters are active." : ""}
                </CardDescription>
              </div>
              <Button onClick={handleExportToCSV} variant="outline" size="sm" disabled={noDataToExport}>
                <Download className="mr-2 h-4 w-4" />
                Download CSV
              </Button>
            </div>
            
            <div className="mt-6 p-4 border rounded-lg bg-muted/30 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <Popover open={isStartDatePickerOpen} onOpenChange={setStartDatePickerOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-[200px] justify-start text-left font-normal",
                        !startDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarDays className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, "PPP") : <span>Start date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={(date) => { setStartDate(date); setStartDatePickerOpen(false); }}
                      initialFocus
                      disabled={(date) => endDate ? date > endDate : false}
                    />
                  </PopoverContent>
                </Popover>
                <span className="text-muted-foreground hidden sm:inline">-</span>
                <Popover open={isEndDatePickerOpen} onOpenChange={setEndDatePickerOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-[200px] justify-start text-left font-normal",
                        !endDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarDays className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, "PPP") : <span>End date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={(date) => { setEndDate(date); setEndDatePickerOpen(false); }}
                      initialFocus
                      disabled={(date) => startDate ? date < startDate : false}
                    />
                  </PopoverContent>
                </Popover>
              </div>
              {hasActiveFilters && (
                <Button onClick={clearFilters} variant="ghost" size="sm">
                  <XCircle className="mr-2 h-4 w-4" />
                  Clear Filters
                </Button>
              )}
            </div>
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                  <ShoppingBag className="h-4 w-4 text-muted-foreground" /> {/* Replaced DollarSign with ShoppingBag for consistency, as actual currency symbol is in text */}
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
                  <CardTitle className="text-sm font-medium">Avg. Sale Value</CardTitle>
                   <ShoppingBag className="h-4 w-4 text-muted-foreground" /> {/* Replaced DollarSign with ShoppingBag */}
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(averageSaleValue)}</div>
                </CardContent>
              </Card>
            </div>

            {categoryPerformance.length > 0 && (
              <Card className="mt-6 mb-6 shadow-md border border-primary/20">
                <CardHeader>
                  <CardTitle className="text-xl font-semibold flex items-center text-primary">
                    <BarChartHorizontal className="mr-2 h-5 w-5" />
                    Category Performance
                  </CardTitle>
                  <CardDescription>Sales revenue and items sold, ranked by category. Reflects current date filters.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px] border rounded-md">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[80px]">Rank</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead className="text-center">Items Sold</TableHead>
                          <TableHead className="text-right">Total Revenue</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {categoryPerformance.map((catPerf, index) => (
                          <TableRow key={catPerf.name} className="hover:bg-muted/10">
                            <TableCell className="font-medium text-center">{index + 1}</TableCell>
                            <TableCell>{catPerf.name}</TableCell>
                            <TableCell className="text-center">{catPerf.itemCount}</TableCell>
                            <TableCell className="text-right font-semibold">{formatCurrency(catPerf.totalAmount)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                     <ScrollBar orientation="vertical" />
                  </ScrollArea>
                </CardContent>
              </Card>
            )}

            <h3 className="text-xl font-semibold mb-4 pt-4 border-t">Sales History</h3>
            {salesHistory.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <FileText className="mx-auto h-12 w-12 mb-4" />
                <p className="text-lg font-semibold">No sales recorded yet.</p>
                <p>Complete some sales to see them appear here.</p>
              </div>
            ) : filteredSales.length === 0 && hasActiveFilters ? (
               <div className="text-center py-10 text-muted-foreground">
                <FileText className="mx-auto h-12 w-12 mb-4" />
                <p className="text-lg font-semibold">No sales match your filters.</p>
                <p>Try adjusting or clearing the date range.</p>
              </div>
            ) : filteredSales.length === 0 && !hasActiveFilters && salesHistory.length > 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <FileText className="mx-auto h-12 w-12 mb-4" />
                <p className="text-lg font-semibold">No sales in the default view.</p>
                <p>This usually means all sales are outside the default un-filtered view, or data is structured in a way that initial display is empty. Check filters or data.</p>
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
                    {filteredSales.map((sale) => (
                      <TableRow key={sale.id} className="hover:bg-muted/10">
                        <TableCell className="font-medium font-code">{sale.id}</TableCell>
                        <TableCell><ClientFormattedDate isoDateString={sale.date} /></TableCell>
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
            Report generated on: {generationTime ? <ClientFormattedDate isoDateString={generationTime} /> : 'Loading...'}
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
