
"use client";

import { useState, useEffect } from 'react';
import { AppHeader } from '@/components/pos/AppHeader';
import { usePos } from '@/context/PosContext';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Save, Settings, Building, Palette, Receipt } from 'lucide-react'; // Added Receipt
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { ThemeSetting } from '@/types';

type SettingSection = "companyName" | "appearance" | "billing"; // Added billing

export default function SettingsPage() {
  const { companyName, setCompanyName, theme, setTheme } = usePos();
  const [currentCompanyName, setCurrentCompanyName] = useState(companyName);
  const [activeSection, setActiveSection] = useState<SettingSection>("companyName");

  useEffect(() => {
    setCurrentCompanyName(companyName);
  }, [companyName]);

  const handleSaveCompanyName = () => {
    setCompanyName(currentCompanyName);
  };

  const handleThemeChange = (newTheme: ThemeSetting) => {
    setTheme(newTheme);
  };

  const settingSections: { id: SettingSection; label: string; icon: React.ElementType }[] = [
    { id: "companyName", label: "Company Info", icon: Building },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "billing", label: "Billing", icon: Receipt }, // Added Billing section
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Left Navigation Panel */}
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

          {/* Right Content Panel */}
          <div className="md:col-span-9">
            {activeSection === "companyName" && (
              <Card className="w-full shadow-xl">
                <CardHeader>
                  <CardTitle className="text-2xl font-headline text-primary flex items-center">
                    <Building className="mr-2 h-6 w-6" />
                    Company Information
                  </CardTitle>
                  <CardDescription>
                    Manage your company's name. This will appear in the header and on receipts.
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
                </CardContent>
                <CardFooter>
                  <Button onClick={handleSaveCompanyName} size="lg" className="w-full md:w-auto ml-auto">
                    <Save className="mr-2 h-5 w-5" />
                    Save Company Name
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
                    Choose how LorvenPOS looks. Your preference is saved automatically.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  <div className="space-y-2">
                    <Label className="text-base">Theme Mode</Label>
                    <RadioGroup
                      value={theme}
                      onValueChange={(value) => handleThemeChange(value as ThemeSetting)}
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
                 {/* No explicit save button for theme as it applies on change */}
              </Card>
            )}

            {activeSection === "billing" && (
              <Card className="w-full shadow-xl">
                <CardHeader>
                  <CardTitle className="text-2xl font-headline text-primary flex items-center">
                    <Receipt className="mr-2 h-6 w-6" />
                    Billing Settings
                  </CardTitle>
                  <CardDescription>
                    Manage your subscription, payment methods, and view invoices. (Placeholder)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  <p className="text-muted-foreground">
                    Billing settings and features will be available here in a future update.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
