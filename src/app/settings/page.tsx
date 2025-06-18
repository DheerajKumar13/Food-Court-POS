
"use client";

import { useState, useEffect } from 'react';
import { AppHeader } from '@/components/pos/AppHeader';
import { usePos } from '@/context/PosContext';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Save, Settings, Building } from 'lucide-react'; // Added Building icon
import { useToast } from '@/hooks/use-toast';

type SettingSection = "companyName" | "appearance" | "integrations"; // Add more as needed

export default function SettingsPage() {
  const { companyName, setCompanyName } = usePos();
  const [currentCompanyName, setCurrentCompanyName] = useState(companyName);
  const [activeSection, setActiveSection] = useState<SettingSection>("companyName");
  const { toast } = useToast();

  useEffect(() => {
    setCurrentCompanyName(companyName);
  }, [companyName]);

  const handleSaveCompanyName = () => {
    setCompanyName(currentCompanyName);
    // Toast is handled by setCompanyName in context
  };

  const settingSections: { id: SettingSection; label: string; icon: React.ElementType }[] = [
    { id: "companyName", label: "Company Name", icon: Building },
    // Future sections can be added here:
    // { id: "appearance", label: "Appearance", icon: Palette },
    // { id: "integrations", label: "Integrations", icon: LinkIcon },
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
                    Manage your company's name and details.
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
                    <p className="text-xs text-muted-foreground">
                      This name will appear in the header and on printed receipts.
                    </p>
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
            {/* Add more conditional rendering for other sections here */}
            {/* e.g., activeSection === "appearance" && <AppearanceSettingsCard /> */}
          </div>
        </div>
      </main>
    </div>
  );
}
