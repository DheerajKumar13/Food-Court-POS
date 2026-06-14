"use client";

import { useState } from 'react';
import { usePos } from '@/context/PosContext';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ShieldCheck, LockKeyhole, KeyRound, MailQuestion } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const { login } = usePos();
  const router = useRouter();
  const { toast } = useToast();

  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Artificial delay for feel
    setTimeout(() => {
      const success = login(code, password);
      if (success) {
        router.push('/');
      } else {
        toast({
          variant: "destructive",
          title: "Authentication Failed",
          description: "Invalid activation code or password. Please try again.",
        });
      }
      setIsLoading(false);
    }, 500);
  };

  const handleChangePassword = () => {
    window.location.href = "mailto:dheerajkumarrapolu@gmail.com?subject=LorvenPOS Password Reset Request";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="h-16 w-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg mb-4">
            <ShieldCheck className="h-10 w-10 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-primary">LorvenPOS</h1>
          <p className="text-muted-foreground">Secure Point of Sale Management</p>
        </div>

        <Card className="shadow-2xl border-primary/10">
          <CardHeader>
            <CardTitle className="text-2xl font-bold flex items-center">
              <LockKeyhole className="mr-2 h-5 w-5 text-primary" />
              Sign In
            </CardTitle>
            <CardDescription>
              Enter your activation credentials to access the system.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="code">Activation Code</Label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="code"
                    type="text"
                    placeholder="Enter code" 
                    className="pl-10"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    id="password"
                    type="password"
                    placeholder="Enter password" 
                    className="pl-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
              <Button type="submit" className="w-full h-12 text-lg font-bold mt-4" disabled={isLoading}>
                {isLoading ? "Validating..." : "Activate System"}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-muted-foreground hover:text-primary"
              onClick={handleChangePassword}
            >
              <MailQuestion className="mr-2 h-4 w-4" />
              Change Password / Support
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              This system is protected. Unauthorized access is prohibited.
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
