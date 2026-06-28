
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
import { BarChart3, FileText, Download, CalendarDays, XCircle, BarChartHorizontal, Package, FileDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ClientFormattedDate } from '@/components/utils/ClientFormattedDate';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function SalesReportPage() {
  const { salesHistory, formatCurrency, categories, companyName } = usePos();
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
        if (saleDate < startOfDayStartDate) return false;
      }
      if (endDate) {
        const endOfDayEndDate = new Date(endDate);
        endOfDayEndDate.setHours(23, 59, 59, 999);
        if (saleDate > endOfDayEndDate) return false;
      }
      return true;
    });
  }, [salesHistory, startDate, endDate]);

  const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  const totalSalesCount = filteredSales.length;
  const averageSaleValue = totalSalesCount > 0 ? totalRevenue / totalSalesCount : 0;

  const categoryPerformance = useMemo(() => {
    if (!filteredSales.length || !categories.length) return [];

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

    return Object.values(salesByCategoryId).sort((a, b) => b.totalAmount - a.totalAmount);
  }, [filteredSales, categories]);

  const itemPerformance = useMemo(() => {
    if (!filteredSales.length) return [];

    const salesByItemId: Record<string, { name: string; code: string; totalAmount: number; itemCount: number }> = {};

    filteredSales.forEach(sale => {
      sale.items.forEach(cartItem => {
        if (!salesByItemId[cartItem.id]) {
          salesByItemId[cartItem.id] = { 
            name: cartItem.name, 
            code: cartItem.itemCode || 'N/A', 
            totalAmount: 0, 
            itemCount: 0 
          };
        }
        salesByItemId[cartItem.id].totalAmount += cartItem.price * cartItem.quantity;
        salesByItemId[cartItem.id].itemCount += cartItem.quantity;
      });
    });

    return Object.values(salesByItemId).sort((a, b) => b.itemCount - a.itemCount);
  }, [filteredSales]);

  const handleExportToCSV = () => {
    if (filteredSales.length === 0 && categoryPerformance.length === 0) {
      alert("No data to export for the selected period.");
      return;
    }

    const csvRows: string[] = ['"Sales Report (IST)"'];

    if (startDate || endDate) {
      let period = "Report Period: ";
      if (startDate) period += `From ${startDate.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}`;
      if (startDate && endDate) period += " ";
      if (endDate) period += `To ${endDate.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}`;
      csvRows.push(`"${period}"`);
    }
    csvRows.push('');

    // Summary
    csvRows.push('"Report Summary"');
    csvRows.push(`"Total Revenue","${totalRevenue.toFixed(2)}"`);
    csvRows.push(`"Total Sales","${totalSalesCount}"`);
    csvRows.push(`"Avg. Sale Value","${averageSaleValue.toFixed(2)}"`);
    csvRows.push('');

    // Item Performance
    csvRows.push('"Item Performance"');
    csvRows.push('"Rank","Item Name","Code","Units Sold","Revenue (INR)"');
    itemPerformance.forEach((item, idx) => {
      csvRows.push(`${idx + 1},"${item.name}","${item.code}",${item.itemCount},${item.totalAmount.toFixed(2)}`);
    });
    csvRows.push('');

    // Category Performance
    csvRows.push('"Category Performance"');
    csvRows.push('"Rank","Category","Units Sold","Revenue (INR)"');
    categoryPerformance.forEach((cat, idx) => {
      csvRows.push(`${idx + 1},"${cat.name}",${cat.itemCount},${cat.totalAmount.toFixed(2)}`);
    });
    csvRows.push('');

    // Sales History
    csvRows.push('"Sales History"');
    csvRows.push('"Sale ID","Date (IST)","Time (IST)","Items Sold","Total Amount (INR)"');
    filteredSales.forEach(sale => {
      const saleDate = new Date(sale.date);
      const formattedDate = saleDate.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' }).split('/').reverse().join('-');
      const formattedTime = saleDate.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour12: false });
      const qty = sale.items.reduce((s, i) => s + i.quantity, 0);
      csvRows.push(`"${sale.id}",${formattedDate},${formattedTime},${qty},${sale.totalAmount.toFixed(2)}`);
    });

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `sales_report_${new Date().getTime()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleExportToPDF = () => {
    if (filteredSales.length === 0) {
      alert("No data to export for the selected period.");
      return;
    }

    const doc = new jsPDF();
    const IST_OPTIONS: Intl.DateTimeFormatOptions = { timeZone: 'Asia/Kolkata', hour12: true, dateStyle: 'medium', timeStyle: 'short' };
    const istTime = new Date().toLocaleString('en-IN', IST_OPTIONS);

    // Header
    doc.setFontSize(22);
    doc.setTextColor(41, 171, 226); // Primary Color
    doc.text(companyName, 14, 20);
    
    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text(`Sales Report (IST)`, 14, 30);
    doc.text(`Generated: ${istTime}`, 14, 37);

    if (startDate || endDate) {
      let period = "Period: ";
      if (startDate) period += format(startDate, "PPP");
      if (startDate && endDate) period += " - ";
      if (endDate) period += format(endDate, "PPP");
      doc.text(period, 14, 44);
    }

    // Summary Section
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text("Report Summary", 14, 55);
    
    autoTable(doc, {
      startY: 60,
      head: [['Total Revenue', 'Total Sales', 'Avg. Sale Value']],
      body: [[
        formatCurrency(totalRevenue),
        totalSalesCount.toString(),
        formatCurrency(averageSaleValue)
      ]],
      theme: 'grid',
      headStyles: { fillColor: [41, 171, 226], textColor: [255, 255, 255] },
    });

    let currentY = (doc as any).lastAutoTable.finalY + 15;

    // Item Performance
    if (itemPerformance.length > 0) {
      doc.text("Item Performance", 14, currentY);
      autoTable(doc, {
        startY: currentY + 5,
        head: [['Rank', 'Item Name', 'Code', 'Units Sold', 'Revenue']],
        body: itemPerformance.map((item, idx) => [
          idx + 1,
          item.name,
          item.code,
          item.itemCount,
          formatCurrency(item.totalAmount)
        ]),
        theme: 'striped',
        headStyles: { fillColor: [41, 171, 226] },
      });
      currentY = (doc as any).lastAutoTable.finalY + 15;
    }

    // Category Performance
    if (categoryPerformance.length > 0) {
      if (currentY > doc.internal.pageSize.getHeight() - 40) doc.addPage();
      doc.text("Category Performance", 14, currentY);
      autoTable(doc, {
        startY: currentY + 5,
        head: [['Rank', 'Category', 'Units Sold', 'Revenue']],
        body: categoryPerformance.map((cat, idx) => [
          idx + 1,
          cat.name,
          cat.itemCount,
          formatCurrency(cat.totalAmount)
        ]),
        theme: 'striped',
        headStyles: { fillColor: [0, 128, 128] }, // Accent color
      });
      currentY = (doc as any).lastAutoTable.finalY + 15;
    }

    // Sales History
    if (currentY > doc.internal.pageSize.getHeight() - 40) doc.addPage();
    doc.text("Sales History (Detailed)", 14, currentY);
    autoTable(doc, {
      startY: currentY + 5,
      head: [['Sale ID', 'Date & Time (IST)', 'Items Qty', 'Total Amount']],
      body: filteredSales.map((sale) => [
        sale.id,
        new Date(sale.date).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        sale.items.reduce((s, i) => s + i.quantity, 0),
        formatCurrency(sale.totalAmount)
      ]),
      theme: 'striped',
      headStyles: { fillColor: [100, 100, 100] },
    });

    doc.save(`sales_report_${new Date().getTime()}.pdf`);
  };

  const clearFilters = () => {
    setStartDate(undefined);
    setEndDate(undefined);
  };
  
  const hasActiveFilters = startDate || endDate;
  const noDataToExport = filteredSales.length === 0;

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
                  Sales Report (IST)
                </CardTitle>
                <CardDescription>
                  Overview of completed sales transactions and item performance.
                </CardDescription>
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <Button onClick={handleExportToPDF} variant="outline" size="sm" disabled={noDataToExport} className="flex-1 sm:flex-none">
                  <FileDown className="mr-2 h-4 w-4" />
                  PDF
                </Button>
                <Button onClick={handleExportToCSV} variant="outline" size="sm" disabled={noDataToExport} className="flex-1 sm:flex-none">
                  <Download className="mr-2 h-4 w-4" />
                  CSV
                </Button>
              </div>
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

          <CardContent className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-primary/5 border-primary/20">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{formatCurrency(totalRevenue)}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Sales</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalSalesCount}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Avg. Sale Value</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(averageSaleValue)}</div>
                </CardContent>
              </Card>
            </div>

            {itemPerformance.length > 0 && (
              <Card className="shadow-md border-primary/20">
                <CardHeader className="bg-primary/5">
                  <CardTitle className="text-xl font-semibold flex items-center text-primary">
                    <Package className="mr-2 h-5 w-5" />
                    Item Performance
                  </CardTitle>
                  <CardDescription>Units sold and revenue generated per item.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <ScrollArea className="h-[350px]">
                    <Table>
                      <TableHeader className="bg-muted/50 sticky top-0 z-10">
                        <TableRow>
                          <TableHead className="w-[80px] text-center">Rank</TableHead>
                          <TableHead>Item Name</TableHead>
                          <TableHead>Code</TableHead>
                          <TableHead className="text-center">Units Sold</TableHead>
                          <TableHead className="text-right pr-6">Revenue</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {itemPerformance.map((item, index) => (
                          <TableRow key={item.name} className="hover:bg-muted/10">
                            <TableCell className="text-center font-medium">{index + 1}</TableCell>
                            <TableCell className="font-semibold">{item.name}</TableCell>
                            <TableCell className="text-xs font-code text-muted-foreground">{item.code}</TableCell>
                            <TableCell className="text-center">{item.itemCount}</TableCell>
                            <TableCell className="text-right pr-6 font-bold text-primary">{formatCurrency(item.totalAmount)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    <ScrollBar orientation="vertical" />
                  </ScrollArea>
                </CardContent>
              </Card>
            )}

            {categoryPerformance.length > 0 && (
              <Card className="shadow-md">
                <CardHeader className="bg-accent/5">
                  <CardTitle className="text-xl font-semibold flex items-center text-accent">
                    <BarChartHorizontal className="mr-2 h-5 w-5" />
                    Category Performance
                  </CardTitle>
                  <CardDescription>Sales grouped by category.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <ScrollArea className="h-[250px]">
                    <Table>
                      <TableHeader className="bg-muted/50 sticky top-0 z-10">
                        <TableRow>
                          <TableHead className="w-[80px] text-center">Rank</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead className="text-center">Units Sold</TableHead>
                          <TableHead className="text-right pr-6">Revenue</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {categoryPerformance.map((cat, index) => (
                          <TableRow key={cat.name} className="hover:bg-muted/10">
                            <TableCell className="text-center font-medium">{index + 1}</TableCell>
                            <TableCell>{cat.name}</TableCell>
                            <TableCell className="text-center">{cat.itemCount}</TableCell>
                            <TableCell className="text-right pr-6 font-semibold">{formatCurrency(cat.totalAmount)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    <ScrollBar orientation="vertical" />
                  </ScrollArea>
                </CardContent>
              </Card>
            )}

            <div className="space-y-4">
              <h3 className="text-xl font-bold text-foreground flex items-center">
                <FileText className="mr-2 h-5 w-5 text-primary" />
                Sales History (IST)
              </h3>
              {filteredSales.length === 0 ? (
                <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed">
                  <FileText className="mx-auto h-12 w-12 mb-4 opacity-20" />
                  <p className="text-lg font-semibold text-muted-foreground">No sales recorded for this period.</p>
                </div>
              ) : (
                <ScrollArea className="h-[400px] border rounded-lg shadow-inner">
                  <Table>
                    <TableHeader className="bg-muted/50 sticky top-0 z-10">
                      <TableRow>
                        <TableHead className="w-[150px]">Sale ID</TableHead>
                        <TableHead>Date & Time (IST)</TableHead>
                        <TableHead className="text-center">Total Items</TableHead>
                        <TableHead className="text-right pr-6">Total Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredSales.map((sale) => (
                        <TableRow key={sale.id} className="hover:bg-muted/5">
                          <TableCell className="font-code text-xs font-medium">{sale.id}</TableCell>
                          <TableCell className="text-sm"><ClientFormattedDate isoDateString={sale.date} /></TableCell>
                          <TableCell className="text-center">{sale.items.reduce((sum, item) => sum + item.quantity, 0)}</TableCell>
                          <TableCell className="text-right pr-6 font-bold">{formatCurrency(sale.totalAmount)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  <ScrollBar orientation="vertical" />
                </ScrollArea>
              )}
            </div>
          </CardContent>
          <CardFooter className="text-sm text-muted-foreground pt-4 border-t bg-muted/5">
            Report generated on (IST): {generationTime ? <ClientFormattedDate isoDateString={generationTime} /> : 'Loading...'}
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
