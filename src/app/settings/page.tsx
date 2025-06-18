
"use client";

import { useState, useEffect } from 'react';
import { AppHeader } from '@/components/pos/AppHeader';
import { usePos } from '@/context/PosContext';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Save, Settings } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const { companyName, setCompanyName } = usePos();
  const [currentCompanyName, setCurrentCompanyName] = useState(companyName);
  const { toast } = useToast();

  useEffect(() => {
    setCurrentCompanyName(companyName);
  }, [companyName]);

  const handleSave = () => {
    setCompanyName(currentCompanyName);
    // Toast is handled by setCompanyName in context
  };

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8 flex justify-center items-start">
        <Card className="w-full max-w-lg shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl font-headline text-primary flex items-center">
              <Settings className="mr-2 h-6 w-6" />
              Application Settings
            </CardTitle>
            <CardDescription>
              Manage your application preferences here.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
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
            <Button onClick={handleSave} size="lg" className="w-full">
              <Save className="mr-2 h-5 w-5" />
              Save Changes
            </Button>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
