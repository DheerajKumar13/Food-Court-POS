
"use client";

import { useState, useEffect } from 'react';
import { AppHeader } from '@/components/pos/AppHeader';
import { usePos } from '@/context/PosContext';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Save, Settings, Building, Palette, Receipt, ReceiptText, SlidersHorizontal, Mail, Clock } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import type { ThemeSetting } from '@/types';
import { useToast } from "@/hooks/use-toast";
import { Textarea } from '@/components/ui/textarea';

type SettingSection = "companyName" | "appearance" | "billing" | "generalPosSettings";

export default function SettingsPage() {
  const { 
    companyName, setCompanyName, 
    companyAddress, setCompanyAddress,
    reportEmails, setReportEmails,
    isDailyReportEnabled, setIsDailyReportEnabled,
    dailyReportTime, setDailyReportTime,
    theme, setTheme,
    isTaxEnabled, setIsTaxEnabled,
    taxRate, setTaxRate,
    upiId, setUpiId,
    isTokenSystemEnabled, setIsTokenSystemEnabled
  } = usePos();
  const { toast } = useToast();

  const [currentCompanyName, setCurrentCompanyName] = useState(companyName);
  const [currentCompanyAddress, setCurrentCompanyAddress] = useState(companyAddress);
  const [currentReportEmails, setCurrentReportEmails] = useState(reportEmails);
  const [currentDailyReportTime, setCurrentDailyReportTime] = useState(dailyReportTime);
  const [activeSection, setActiveSection] = useState<SettingSection>("companyName");
  
  const [currentTaxRatePercentage, setCurrentTaxRatePercentage] = useState<string>("");
  const [currentUpiId, setCurrentUpiId] = useState(upiId);

  useEffect(() => {
    setCurrentCompanyName(companyName);
    setCurrentCompanyAddress(companyAddress);
    setCurrentReportEmails(reportEmails);
    setCurrentDailyReportTime(dailyReportTime);
    setCurrentUpiId(upiId);
  }, [companyName, companyAddress, reportEmails, dailyReportTime, upiId]);

  useEffect(() => {
    setCurrentTaxRatePercentage((taxRate * 100).toFixed(2));
  }, [taxRate]);

  const handleSaveCompanyInfo = () => {
    setCompanyName(currentCompanyName);
    setCompanyAddress(currentCompanyAddress);
    setReportEmails(currentReportEmails);
    setDailyReportTime(currentDailyReportTime);
    toast({ title: "Company Info Saved", description: "Your details and reporting settings have been updated." });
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

  const settingSections: { id: SettingSection; label: string; icon: React.ElementType }[] = [
    { id: "companyName", label: "Company Info", icon: Building },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "billing", label: "Billing & Tax", icon: ReceiptText },
    { id: "generalPosSettings", label: "General POS Settings", icon: SlidersHorizontal },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-3">
            <Card className="sticky top-24 shadow-lg">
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
                  <CardDescription>
                    Manage your company details and automated reporting.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  <div className="space-y-2">
                    <Label htmlFor="company-name-input" className="text-base">Company Name</Label>
                    <Input
                      id="company-name-input"
                      value={currentCompanyName}
                      onChange={(e) => setCurrentCompanyName(e.target.value)}
                      placeholder="Your Company LLC"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company-address-input" className="text-base">Company Address</Label>
                    <Textarea
                      id="company-address-input"
                      value={currentCompanyAddress}
                      onChange={(e) => setCurrentCompanyAddress(e.target.value)}
                      placeholder="123 Main Street..."
                      rows={2}
                    />
                  </div>
                  
                  <div className="border-t pt-6 space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="text-base">Daily Sales Email Report</Label>
                        <p className="text-sm text-muted-foreground">Automatically send sales summaries to specified emails.</p>
                      </div>
                      <Switch
                        checked={isDailyReportEnabled}
                        onCheckedChange={setIsDailyReportEnabled}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="report-emails-input" className="text-base flex items-center">
                        <Mail className="mr-2 h-4 w-4" /> Report Email Addresses
                      </Label>
                      <Input
                        id="report-emails-input"
                        value={currentReportEmails}
                        onChange={(e) => setCurrentReportEmails(e.target.value)}
                        placeholder="email1@example.com, email2@example.com"
                      />
                      <p className="text-xs text-muted-foreground">Use commas to separate multiple email addresses.</p>
                    </div>

                    <div className="space-y-2 w-48">
                      <Label htmlFor="report-time-input" className="text-base flex items-center">
                        <Clock className="mr-2 h-4 w-4" /> Trigger Time
                      </Label>
                      <Input
                        id="report-time-input"
                        type="time"
                        value={currentDailyReportTime}
                        onChange={(e) => setCurrentDailyReportTime(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">Time when report will be sent daily.</p>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button onClick={handleSaveCompanyInfo} size="lg" className="w-full md:w-auto ml-auto">
                    <Save className="mr-2 h-5 w-5" /> Save Changes
                  </Button>
                </CardFooter>
              </Card>
            )}

            {activeSection === "appearance" && (
              <Card className="w-full shadow-xl">
                <CardHeader>
                  <CardTitle className="text-2xl font-headline text-primary flex items-center">
                    <Palette className="mr-2 h-6 w-6" /> Appearance
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  <div className="space-y-2">
                    <Label className="text-base">Theme Mode</Label>
                    <RadioGroup value={theme} onValueChange={(v) => setTheme(v as ThemeSetting)} className="mt-2 space-y-2">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="light" id="theme-light" />
                        <Label htmlFor="theme-light" className="font-normal">Light</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="dark" id="theme-dark" />
                        <Label htmlFor="theme-dark" className="font-normal">Dark</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="system" id="theme-system" />
                        <Label htmlFor="theme-system" className="font-normal">System</Label>
                      </div>
                    </RadioGroup>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button onClick={handleSaveAppearanceSettings} size="lg" className="w-full md:w-auto ml-auto">
                    <Save className="mr-2 h-5 w-5" /> Save Appearance
                  </Button>
                </CardFooter>
              </Card>
            )}

            {activeSection === "billing" && (
              <Card className="w-full shadow-xl">
                <CardHeader>
                  <CardTitle className="text-2xl font-headline text-primary flex items-center">
                     <ReceiptText className="mr-2 h-6 w-6" /> Billing & Payments
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  <div className="flex items-center space-x-2">
                    <Switch id="tax-enable-switch" checked={isTaxEnabled} onCheckedChange={setIsTaxEnabled} />
                    <Label htmlFor="tax-enable-switch" className="text-base">Enable Tax</Label>
                  </div>
                  {isTaxEnabled && (
                    <div className="space-y-2 pl-8">
                      <Label htmlFor="tax-rate-input">Tax Rate (%)</Label>
                      <Input id="tax-rate-input" type="number" value={currentTaxRatePercentage} onChange={(e) => setCurrentTaxRatePercentage(e.target.value)} className="w-32" />
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label htmlFor="upi-id-input">UPI ID</Label>
                    <Input id="upi-id-input" value={currentUpiId} onChange={(e) => setCurrentUpiId(e.target.value)} placeholder="your-id@bank" />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button onClick={handleSaveBillingSettings} size="lg" className="w-full md:w-auto ml-auto">
                    <Save className="mr-2 h-5 w-5" /> Save Billing
                  </Button>
                </CardFooter>
              </Card>
            )}

            {activeSection === "generalPosSettings" && (
              <Card className="w-full shadow-xl">
                <CardHeader>
                  <CardTitle className="text-2xl font-headline text-primary flex items-center">
                    <SlidersHorizontal className="mr-2 h-6 w-6" /> General POS
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  <div className="flex items-center space-x-2">
                    <Switch id="token-system-enable-switch" checked={isTokenSystemEnabled} onCheckedChange={setIsTokenSystemEnabled} />
                    <Label htmlFor="token-system-enable-switch" className="text-base">Enable Token System</Label>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button onClick={handleSaveGeneralPosSettings} size="lg" className="w-full md:w-auto ml-auto">
                    <Save className="mr-2 h-5 w-5" /> Save General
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
