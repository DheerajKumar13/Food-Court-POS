
"use client";

import { useState, useEffect } from 'react';
import { AppHeader } from '@/components/pos/AppHeader';
import { usePos } from '@/context/PosContext';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Save, Settings, Building, Palette, ReceiptText, SlidersHorizontal, FileSpreadsheet, Plus, Trash2, Mail, Clock, Phone, Send, Loader2, Key } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ThemeSetting, CsvMapping, MappingEntry } from '@/types';
import { useToast } from "@/hooks/use-toast";
import { Textarea } from '@/components/ui/textarea';
import { v4 as uuidv4 } from 'uuid';
import { sendDailyReport } from '@/ai/flows/send-daily-report';

type SettingSection = "companyName" | "appearance" | "billing" | "generalPosSettings" | "csvMapping";

const INTERNAL_FIELDS = [
  { value: 'name', label: 'Item Name' },
  { value: 'category', label: 'Category' },
  { value: 'price', label: 'Price' },
];

export default function SettingsPage() {
  const { 
    companyName, setCompanyName, 
    companyAddress, setCompanyAddress,
    companyPhone, setCompanyPhone,
    companyEmail, setCompanyEmail,
    resendApiKey, setResendApiKey,
    reportEmails, setReportEmails,
    isDailyReportEnabled, setIsDailyReportEnabled,
    dailyReportTime, setDailyReportTime,
    theme, setTheme,
    isTaxEnabled, setIsTaxEnabled,
    taxRate, setTaxRate,
    upiId, setUpiId,
    isTokenSystemEnabled, setIsTokenSystemEnabled,
    csvMapping, setCsvMapping,
    salesHistory
  } = usePos();
  const { toast } = useToast();

  const [currentCompanyName, setCurrentCompanyName] = useState(companyName);
  const [currentCompanyAddress, setCurrentCompanyAddress] = useState(companyAddress);
  const [currentCompanyPhone, setCurrentCompanyPhone] = useState(companyPhone);
  const [currentCompanyEmail, setCurrentCompanyEmail] = useState(companyEmail);
  const [currentResendApiKey, setCurrentResendApiKey] = useState(resendApiKey);
  const [currentReportEmails, setCurrentReportEmails] = useState(reportEmails);
  const [currentDailyReportTime, setCurrentDailyReportTime] = useState(dailyReportTime);
  const [activeSection, setActiveSection] = useState<SettingSection>("companyName");
  
  const [currentTaxRatePercentage, setCurrentTaxRatePercentage] = useState<string>("");
  const [currentUpiId, setCurrentUpiId] = useState(upiId);
  const [currentCsvMapping, setCurrentCsvMapping] = useState<CsvMapping>(csvMapping);
  
  const [isSendingReport, setIsSendingReport] = useState(false);

  // New Mapping Input States
  const [newHeaderName, setNewHeaderName] = useState("");
  const [newTargetField, setNewTargetField] = useState<string>("name");

  useEffect(() => {
    setCurrentCompanyName(companyName);
    setCurrentCompanyAddress(companyAddress);
    setCurrentCompanyPhone(companyPhone);
    setCurrentCompanyEmail(companyEmail);
    setCurrentResendApiKey(resendApiKey);
    setCurrentReportEmails(reportEmails);
    setCurrentDailyReportTime(dailyReportTime);
    setCurrentUpiId(upiId);
    setCurrentCsvMapping(csvMapping);
  }, [companyName, companyAddress, companyPhone, companyEmail, resendApiKey, reportEmails, dailyReportTime, upiId, csvMapping]);

  useEffect(() => {
    setCurrentTaxRatePercentage((taxRate * 100).toFixed(2));
  }, [taxRate]);

  const handleSaveCompanyInfo = () => {
    setCompanyName(currentCompanyName);
    setCompanyAddress(currentCompanyAddress);
    setCompanyPhone(currentCompanyPhone);
    setCompanyEmail(currentCompanyEmail);
    setResendApiKey(currentResendApiKey);
    setReportEmails(currentReportEmails);
    setDailyReportTime(currentDailyReportTime);
    toast({ title: "Company Info Saved" });
  };

  const handleManualReportSend = async () => {
    if (!currentReportEmails.trim()) {
      toast({ 
        title: "Missing Emails", 
        description: "Please enter at least one recipient email address.", 
        variant: "destructive" 
      });
      return;
    }

    setIsSendingReport(true);
    try {
      const now = new Date();
      // IST Session Filter (9 AM - 11:59 PM)
      const istOptions: Intl.DateTimeFormatOptions = { timeZone: 'Asia/Kolkata', year: 'numeric', month: 'numeric', day: 'numeric' };
      const istDateString = now.toLocaleDateString('en-CA', istOptions); // YYYY-MM-DD
      const sessionStart = new Date(`${istDateString}T09:00:00+05:30`);
      const sessionEnd = new Date(`${istDateString}T23:59:59+05:30`);

      const sessionSales = salesHistory.filter(sale => {
        const saleDate = new Date(sale.date);
        return saleDate >= sessionStart && saleDate <= sessionEnd;
      });

      const totalRevenue = sessionSales.reduce((sum, s) => sum + s.totalAmount, 0);
      const salesCount = sessionSales.length;
      const emails = currentReportEmails.split(',').map(e => e.trim()).filter(e => e !== '');

      const result = await sendDailyReport({
        emails,
        totalRevenue,
        salesCount,
        companyName: currentCompanyName,
        fromEmail: currentCompanyEmail || undefined,
        apiKey: currentResendApiKey || undefined
      });

      if (result.success) {
        toast({ title: "Success", description: result.message });
      } else {
        toast({ title: "Failed to Send", description: result.message, variant: "destructive" });
      }
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsSendingReport(false);
    }
  };

  const handleSaveAppearanceSettings = () => {
    setTheme(theme); 
    toast({ title: "Appearance Settings Saved" });
  };

  const handleSaveBillingSettings = () => {
    setIsTaxEnabled(isTaxEnabled);
    const newPercentageNum = parseFloat(currentTaxRatePercentage);
    if (!isNaN(newPercentageNum)) setTaxRate(newPercentageNum / 100);
    setUpiId(currentUpiId);
    toast({ title: "Billing Settings Saved" });
  };

  const handleSaveGeneralPosSettings = () => {
    setIsTokenSystemEnabled(isTokenSystemEnabled); 
    toast({ title: "General Settings Saved" });
  };

  const handleSaveCsvMapping = () => {
    setCsvMapping(currentCsvMapping);
    toast({ title: "CSV Mapping Saved" });
  };

  const addMappingRow = () => {
    if (!newHeaderName.trim()) {
      toast({ title: "Error", description: "Please enter a CSV column name.", variant: "destructive" });
      return;
    }
    const newRow: MappingEntry = {
      id: uuidv4(),
      field: newTargetField as any,
      header: newHeaderName.trim(),
    };
    setCurrentCsvMapping(prev => [newRow, ...prev]);
    setNewHeaderName("");
  };

  const updateMappingField = (id: string, field: any) => {
    setCurrentCsvMapping(prev => prev.map(row => row.id === id ? { ...row, field } : row));
  };

  const removeMappingRow = (id: string) => {
    setCurrentCsvMapping(prev => prev.filter(row => row.id !== id));
  };

  const settingSections: { id: SettingSection; label: string; icon: React.ElementType }[] = [
    { id: "companyName", label: "Company Info", icon: Building },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "billing", label: "Billing & Tax", icon: ReceiptText },
    { id: "generalPosSettings", label: "General POS Settings", icon: SlidersHorizontal },
    { id: "csvMapping", label: "CSV Mapping", icon: FileSpreadsheet },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-3">
            <Card className="sticky top-24 shadow-lg border-primary/20">
              <CardHeader>
                <CardTitle className="text-xl font-headline flex items-center text-primary">
                  <Settings className="mr-2 h-5 w-5" />
                  Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <nav className="flex flex-col space-y-1 p-2">
                  {settingSections.map((section) => (
                    <Button
                      key={section.id}
                      variant={activeSection === section.id ? "default" : "ghost"}
                      className="w-full justify-start px-3 py-2"
                      onClick={() => setActiveSection(section.id)}
                    >
                      <section.icon className="mr-3 h-5 w-5" />
                      {section.label}
                    </Button>
                  ))}
                </nav>
              </CardContent>
            </Card>
          </div>

          <div className="md:col-span-9 space-y-8">
            {activeSection === "companyName" && (
              <Card className="w-full shadow-xl">
                <CardHeader>
                  <CardTitle className="text-2xl font-headline text-primary flex items-center">
                    <Building className="mr-2 h-6 w-6" />
                    Company Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  <div className="space-y-2">
                    <Label htmlFor="company-name-input">Company Name</Label>
                    <Input id="company-name-input" value={currentCompanyName} onChange={(e) => setCurrentCompanyName(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company-address-input">Company Address</Label>
                    <Textarea id="company-address-input" value={currentCompanyAddress} onChange={(e) => setCurrentCompanyAddress(e.target.value)} rows={2} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="company-phone-input" className="flex items-center"><Phone className="mr-2 h-4 w-4" /> Company Phone</Label>
                      <Input id="company-phone-input" value={currentCompanyPhone} onChange={(e) => setCurrentCompanyPhone(e.target.value)} placeholder="+91 12345 67890" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="company-email-input" className="flex items-center"><Mail className="mr-2 h-4 w-4" /> Company Email</Label>
                      <Input id="company-email-input" type="email" value={currentCompanyEmail} onChange={(e) => setCurrentCompanyEmail(e.target.value)} placeholder="contact@lorvenpos.com" />
                    </div>
                  </div>
                  <div className="space-y-2 border-t pt-4">
                    <Label htmlFor="resend-api-key-input" className="flex items-center text-accent"><Key className="mr-2 h-4 w-4" /> Resend API Key (Optional)</Label>
                    <Input 
                      id="resend-api-key-input" 
                      type="password" 
                      value={currentResendApiKey} 
                      onChange={(e) => setCurrentResendApiKey(e.target.value)} 
                      placeholder="re_xxxxxxxxxxxxxx" 
                    />
                    <p className="text-[10px] text-muted-foreground italic">If provided, this key will be used for sending emails instead of the default system key.</p>
                  </div>
                  <div className="border-t pt-6 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <Label className="text-base font-semibold">Daily Sales Email Report (IST)</Label>
                        <p className="text-xs text-muted-foreground">Automated daily summary sent to your team.</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={handleManualReportSend} 
                          disabled={isSendingReport}
                          className="text-xs"
                        >
                          {isSendingReport ? (
                            <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                          ) : (
                            <Send className="mr-2 h-3 w-3" />
                          )}
                          Send Report Now
                        </Button>
                        <Switch checked={isDailyReportEnabled} onCheckedChange={setIsDailyReportEnabled} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="report-emails-input" className="flex items-center"><Mail className="mr-2 h-4 w-4" /> Report Recipient Emails</Label>
                      <Input id="report-emails-input" value={currentReportEmails} onChange={(e) => setCurrentReportEmails(e.target.value)} placeholder="email1@example.com, email2@example.com" />
                      <p className="text-[10px] text-muted-foreground italic">Separate multiple emails with commas.</p>
                    </div>
                    <div className="space-y-2 w-48">
                      <Label htmlFor="report-time-input" className="flex items-center"><Clock className="mr-2 h-4 w-4" /> IST Trigger Time</Label>
                      <Input id="report-time-input" type="time" value={currentDailyReportTime} onChange={(e) => setCurrentDailyReportTime(e.target.value)} />
                    </div>
                  </div>
                </CardContent>
                <CardFooter><Button onClick={handleSaveCompanyInfo} className="ml-auto"><Save className="mr-2 h-4 w-4" /> Save Info</Button></CardFooter>
              </Card>
            )}

            {activeSection === "appearance" && (
              <Card className="w-full shadow-xl">
                <CardHeader><CardTitle className="flex items-center"><Palette className="mr-2 h-6 w-6" /> Appearance</CardTitle></CardHeader>
                <CardContent>
                  <RadioGroup value={theme} onValueChange={(v) => setTheme(v as ThemeSetting)} className="space-y-2">
                    {['light', 'dark', 'system'].map(t => (
                      <div key={t} className="flex items-center space-x-2">
                        <RadioGroupItem value={t} id={`theme-${t}`} /><Label htmlFor={`theme-${t}`} className="capitalize">{t}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                </CardContent>
                <CardFooter><Button onClick={handleSaveAppearanceSettings} className="ml-auto"><Save className="mr-2 h-4 w-4" /> Save Theme</Button></CardFooter>
              </Card>
            )}

            {activeSection === "billing" && (
              <Card className="w-full shadow-xl">
                <CardHeader><CardTitle className="flex items-center"><ReceiptText className="mr-2 h-6 w-6" /> Billing & Tax</CardTitle></CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center space-x-2">
                    <Switch id="tax-enable-switch" checked={isTaxEnabled} onCheckedChange={setIsTaxEnabled} />
                    <Label htmlFor="tax-enable-switch">Enable Tax Calculation</Label>
                  </div>
                  {isTaxEnabled && (
                    <div className="space-y-2 pl-8">
                      <Label htmlFor="tax-rate-input">Tax Rate (%)</Label>
                      <Input id="tax-rate-input" type="number" value={currentTaxRatePercentage} onChange={(e) => setCurrentTaxRatePercentage(e.target.value)} className="w-32" />
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="upi-id-input">UPI ID for Payments</Label>
                    <Input id="upi-id-input" value={currentUpiId} onChange={(e) => setCurrentUpiId(e.target.value)} placeholder="your-id@bank" />
                  </div>
                </CardContent>
                <CardFooter><Button onClick={handleSaveBillingSettings} className="ml-auto"><Save className="mr-2 h-4 w-4" /> Save Billing</Button></CardFooter>
              </Card>
            )}

            {activeSection === "generalPosSettings" && (
              <Card className="w-full shadow-xl">
                <CardHeader><CardTitle className="flex items-center"><SlidersHorizontal className="mr-2 h-6 w-6" /> General POS</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-2">
                    <Switch id="token-system-enable-switch" checked={isTokenSystemEnabled} onCheckedChange={setIsTokenSystemEnabled} />
                    <Label htmlFor="token-system-enable-switch">Enable Token System</Label>
                  </div>
                </CardContent>
                <CardFooter><Button onClick={handleSaveGeneralPosSettings} className="ml-auto"><Save className="mr-2 h-4 w-4" /> Save POS Settings</Button></CardFooter>
              </Card>
            )}

            {activeSection === "csvMapping" && (
              <Card className="w-full shadow-xl">
                <CardHeader>
                  <CardTitle className="flex items-center text-primary"><FileSpreadsheet className="mr-2 h-6 w-6" /> CSV Field Mapping</CardTitle>
                  <CardDescription>Configure how column headers in your Excel/CSV files map to POS fields.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 border rounded-lg bg-muted/30">
                    <div className="sm:col-span-6">
                      <Label className="text-xs mb-1.5 block font-bold">CSV Column Header Name</Label>
                      <Input 
                        placeholder="e.g. Item Name, Price, etc." 
                        value={newHeaderName} 
                        onChange={(e) => setNewHeaderName(e.target.value)} 
                        onKeyDown={(e) => e.key === 'Enter' && addMappingRow()}
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <Label className="text-xs mb-1.5 block font-bold">Map to POS Field</Label>
                      <Select value={newTargetField} onValueChange={setNewTargetField}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {INTERNAL_FIELDS.map(f => (
                            <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="sm:col-span-2 flex items-end">
                      <Button onClick={addMappingRow} className="w-full h-10" variant="secondary">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {currentCsvMapping.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                        No mappings defined. Add one above.
                      </div>
                    ) : (
                      currentCsvMapping.map((row) => (
                        <div key={row.id} className="flex items-center justify-between p-4 bg-card border rounded-lg shadow-sm hover:border-primary/40 transition-colors">
                          <div className="flex flex-col flex-grow">
                            <span className="text-sm font-bold text-primary">{row.header}</span>
                            <span className="text-xs text-muted-foreground">Maps to:</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Select value={row.field} onValueChange={(v) => updateMappingField(row.id, v)}>
                              <SelectTrigger className="w-[140px] h-8 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {INTERNAL_FIELDS.map(f => (
                                  <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => removeMappingRow(row.id)}
                              className="h-8 w-8 text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between border-t pt-6">
                  <p className="text-xs text-muted-foreground italic">New mappings are added to the top of the list.</p>
                  <Button onClick={handleSaveCsvMapping}>
                    <Save className="mr-2 h-4 w-4" /> Save Mappings
                  </Button>
                </CardFooter>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
