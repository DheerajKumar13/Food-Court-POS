
"use client";

import { useState, useEffect } from 'react';
import { AppHeader } from '@/components/pos/AppHeader';
import { usePos } from '@/context/PosContext';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Save, Settings, Building, Palette, Receipt, Percent, SlidersHorizontal, ReceiptText } from 'lucide-react';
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
    theme, setTheme,
    isTaxEnabled, setIsTaxEnabled,
    taxRate, setTaxRate,
    upiId, setUpiId,
    isTokenSystemEnabled, setIsTokenSystemEnabled
  } = usePos();
  const { toast } = useToast();

  const [currentCompanyName, setCurrentCompanyName] = useState(companyName);
  const [currentCompanyAddress, setCurrentCompanyAddress] = useState(companyAddress);
  const [activeSection, setActiveSection] = useState<SettingSection>("companyName");
  
  const [currentTaxRatePercentage, setCurrentTaxRatePercentage] = useState<string>("");
  const [currentUpiId, setCurrentUpiId] = useState(upiId);

  useEffect(() => {
    setCurrentCompanyName(companyName);
    setCurrentCompanyAddress(companyAddress);
    setCurrentUpiId(upiId);
  }, [companyName, companyAddress, upiId]);

  useEffect(() => {
    setCurrentTaxRatePercentage((taxRate * 100).toFixed(2));
  }, [taxRate]);


  const handleSaveCompanyInfo = () => {
    setCompanyName(currentCompanyName);
    setCompanyAddress(currentCompanyAddress);
    // Individual toasts are fired from the context setters
  };

  const handleSaveAppearanceSettings = () => {
    setTheme(theme); 
    toast({ title: "Appearance Settings Saved", description: "Your theme preferences have been saved." });
  };

  const handleTaxRateInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentTaxRatePercentage(e.target.value);
  };

  const handleSaveBillingSettings = () => {
    setIsTaxEnabled(isTaxEnabled);

    const newPercentageNum = parseFloat(currentTaxRatePercentage);
    if (!isNaN(newPercentageNum) && newPercentageNum >= 0 && newPercentageNum <= 100) {
      setTaxRate(newPercentageNum / 100);
    } else if (currentTaxRatePercentage.trim() !== "" && isTaxEnabled) {
      toast({
        variant: "destructive",
        title: "Invalid Tax Rate",
        description: "Please enter a valid percentage (0-100). Tax rate was not saved.",
      });
      // Do not revert, let user correct it.
      return; // Stop saving if tax is enabled but rate is invalid
    } else {
        // If tax is disabled, or input is empty, don't validate, just save other settings.
    }
    
    setUpiId(currentUpiId);
    toast({ title: "Billing Settings Saved", description: "Your tax and payment settings have been updated." });
  };

  const handleSaveGeneralPosSettings = () => {
    setIsTokenSystemEnabled(isTokenSystemEnabled); 
    toast({ title: "General Settings Saved", description: "Your general POS preferences have been saved." });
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
                    Manage your company's name and address. This will appear on receipts.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  <div className="space-y-2">
                    <Label htmlFor="company-name-input" className="text-base">
                      Company Name
                    </Label>
                    <Input
                      id="company-name-input"
                      value={currentCompanyName}
                      onChange={(e) => setCurrentCompanyName(e.target.value)}
                      placeholder="Your Company LLC"
                      className="text-base"
                    />
                  </div>
                   <div className="space-y-2">
                    <Label htmlFor="company-address-input" className="text-base">
                      Company Address
                    </Label>
                    <Textarea
                      id="company-address-input"
                      value={currentCompanyAddress}
                      onChange={(e) => setCurrentCompanyAddress(e.target.value)}
                      placeholder="123 Main Street..."
                      className="text-base"
                      rows={3}
                    />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button onClick={handleSaveCompanyInfo} size="lg" className="w-full md:w-auto ml-auto">
                    <Save className="mr-2 h-5 w-5" />
                    Save Company Info
                  </Button>
                </CardFooter>
              </Card>
            )}

            {activeSection === "appearance" && (
              <Card className="w-full shadow-xl">
                <CardHeader>
                  <CardTitle className="text-2xl font-headline text-primary flex items-center">
                    <Palette className="mr-2 h-6 w-6" />
                    Appearance Settings
                  </CardTitle>
                  <CardDescription>
                    Choose how LorvenPOS looks. Your preference is saved automatically upon selection, click save to confirm.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  <div className="space-y-2">
                    <Label className="text-base">Theme Mode</Label>
                    <RadioGroup
                      value={theme}
                      onValueChange={(value) => setTheme(value as ThemeSetting)}
                      className="mt-2 space-y-2"
                    >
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
                        <Label htmlFor="theme-system" className="font-normal">System Default</Label>
                      </div>
                    </RadioGroup>
                    <p className="text-xs text-muted-foreground pt-2">
                      Selecting "System" will automatically match your operating system's theme.
                    </p>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button onClick={handleSaveAppearanceSettings} size="lg" className="w-full md:w-auto ml-auto">
                    <Save className="mr-2 h-5 w-5" />
                    Save Appearance
                  </Button>
                </CardFooter>
              </Card>
            )}

            {activeSection === "billing" && (
              <>
                <Card className="w-full shadow-xl">
                  <CardHeader>
                    <CardTitle className="text-2xl font-headline text-primary flex items-center">
                       <ReceiptText className="mr-2 h-6 w-6" />
                       Billing & Payments
                    </CardTitle>
                    <CardDescription>
                       Configure sales tax and UPI payment details for your transactions.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6 pt-6">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="tax-enable-switch"
                        checked={isTaxEnabled}
                        onCheckedChange={setIsTaxEnabled}
                      />
                      <Label htmlFor="tax-enable-switch" className="text-base">Enable Sales Tax</Label>
                    </div>
                    {isTaxEnabled && (
                      <div className="space-y-2 pl-8">
                        <Label htmlFor="tax-rate-input" className="text-base">
                          Tax Rate (%)
                        </Label>
                        <Input
                          id="tax-rate-input"
                          type="number"
                          value={currentTaxRatePercentage}
                          onChange={handleTaxRateInputChange}
                          placeholder="e.g., 8.00"
                          className="text-base w-32"
                          min="0"
                          max="100"
                          step="0.01"
                        />
                      </div>
                    )}
                    <div className="space-y-2">
                      <Label htmlFor="upi-id-input" className="text-base">
                        UPI ID (for QR Code Payments)
                      </Label>
                      <Input
                          id="upi-id-input"
                          value={currentUpiId}
                          onChange={(e) => setCurrentUpiId(e.target.value)}
                          placeholder="your-id@bank"
                          className="text-base"
                      />
                      <p className="text-xs text-muted-foreground pt-1">
                          Enter your UPI Virtual Payment Address (VPA). This will be used to generate a scannable QR code on the bill.
                      </p>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button onClick={handleSaveBillingSettings} size="lg" className="w-full md:w-auto ml-auto">
                      <Save className="mr-2 h-5 w-5" />
                      Save Billing Settings
                    </Button>
                  </CardFooter>
                </Card>
                
                <Card className="w-full shadow-xl">
                  <CardHeader>
                    <CardTitle className="text-2xl font-headline text-primary flex items-center">
                      <Receipt className="mr-2 h-6 w-6" />
                      Subscription & Invoices (Placeholder)
                    </CardTitle>
                    <CardDescription>
                      Manage your subscription, payment methods, and view invoices.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6 pt-6">
                    <p className="text-muted-foreground">
                      Subscription management and invoice history will be available here in a future update.
                    </p>
                  </CardContent>
                </Card>
              </>
            )}

            {activeSection === "generalPosSettings" && (
              <Card className="w-full shadow-xl">
                <CardHeader>
                  <CardTitle className="text-2xl font-headline text-primary flex items-center">
                    <SlidersHorizontal className="mr-2 h-6 w-6" />
                    General POS Settings
                  </CardTitle>
                  <CardDescription>
                    Configure general behavior and defaults for the Point of Sale system.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="token-system-enable-switch"
                      checked={isTokenSystemEnabled}
                      onCheckedChange={setIsTokenSystemEnabled}
                    />
                    <Label htmlFor="token-system-enable-switch" className="text-base">Enable Token System</Label>
                  </div>
                  <p className="text-xs text-muted-foreground pl-8">
                    When enabled, allows generating separate tokens for items based on their category.
                  </p>
                  <p className="text-muted-foreground mt-4">
                    More general POS settings will be available here in a future update.
                  </p>
                </CardContent>
                <CardFooter>
                  <Button onClick={handleSaveGeneralPosSettings} size="lg" className="w-full md:w-auto ml-auto">
                    <Save className="mr-2 h-5 w-5" />
                    Save General Settings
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
