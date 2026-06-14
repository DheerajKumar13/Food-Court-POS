
"use client";

import { useState, useEffect } from 'react';
import { AppHeader } from '@/components/pos/AppHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { usePos } from '@/context/PosContext';
import { 
  ClipboardList, 
  Store, 
  ShoppingCart, 
  Truck, 
  Package, 
  Send, 
  Plus, 
  Minus,
  MessageCircle,
  Phone,
  StickyNote,
  User
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

type GoodsCategory = "Upahar" | "Kirana" | "Zomato" | "Goods";

interface GoodsItem {
  name: string;
  quantity: number;
}

const DEFAULT_UPAHAR_ITEMS = ["Pizza Base", "Sandwich Bread", "Garlic bread", "Burger buns"];

export default function NeededGoodsPage() {
  const { companyName, companyPhone } = usePos();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState<GoodsCategory>("Upahar");
  
  // State for Upahar (Structured list)
  const [upaharItems, setUpaharItems] = useState<GoodsItem[]>(
    DEFAULT_UPAHAR_ITEMS.map(name => ({ name, quantity: 0 }))
  );
  
  // State for notepad categories (Kirana, Zomato, Goods)
  const [categoryNotes, setCategoryNotes] = useState<Record<Exclude<GoodsCategory, "Upahar">, string>>({
    "Kirana": "",
    "Zomato": "",
    "Goods": "",
  });
  
  const [recipientPhone, setRecipientPhone] = useState("");
  const [senderPhone, setSenderPhone] = useState("");

  // Sync sender phone with company phone initially
  useEffect(() => {
    if (companyPhone) {
      setSenderPhone(companyPhone);
    }
  }, [companyPhone]);

  const handleUpaharQuantityChange = (itemName: string, change: number) => {
    setUpaharItems(prev => prev.map(item => 
      item.name === itemName 
        ? { ...item, quantity: Math.max(0, item.quantity + change) } 
        : item
    ));
  };

  const handleUpaharManualQuantityChange = (itemName: string, value: string) => {
    const numValue = parseInt(value) || 0;
    setUpaharItems(prev => prev.map(item => 
      item.name === itemName 
        ? { ...item, quantity: Math.max(0, numValue) } 
        : item
    ));
  };

  const handleNoteChange = (value: string) => {
    if (activeTab === "Upahar") return;
    setCategoryNotes(prev => ({
      ...prev,
      [activeTab]: value
    }));
  };

  const handleSendToWhatsApp = () => {
    if (!recipientPhone.trim()) {
      toast({
        title: "Missing Phone Number",
        description: "Please enter a valid phone number to send the order.",
        variant: "destructive"
      });
      return;
    }

    let itemLines = "";
    if (activeTab === "Upahar") {
      const itemsToOrder = upaharItems.filter(item => item.quantity > 0);
      if (itemsToOrder.length === 0) {
        toast({
          title: "No Items Selected",
          description: "Please add quantities for items in the Upahar section.",
          variant: "destructive"
        });
        return;
      }
      itemLines = itemsToOrder.map(item => `- ${item.name}: ${item.quantity}`).join('\n');
    } else {
      const note = categoryNotes[activeTab].trim();
      if (!note) {
        toast({
          title: "Notepad is Empty",
          description: `Please type your requirements in the ${activeTab} notepad.`,
          variant: "destructive"
        });
        return;
      }
      itemLines = note;
    }

    const senderContact = senderPhone ? ` (Contact: ${senderPhone})` : "";
    const message = `Hi, this is ${companyName}${senderContact}.\n\nWe need following items for ${activeTab}:\n\n${itemLines}\n\nThank you.`;
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${recipientPhone.replace(/\D/g, '')}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
    
    toast({
      title: "Opening WhatsApp",
      description: `Sending ${activeTab} order to ${recipientPhone}`
    });
  };

  const categoryIcons: Record<GoodsCategory, any> = {
    "Upahar": Store,
    "Kirana": ShoppingCart,
    "Zomato": Truck,
    "Goods": Package
  };

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8 h-[calc(100vh-12rem)]">
          {/* Sidebar */}
          <div className="w-full md:w-64 flex flex-col gap-4">
            <Card className="shadow-lg border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-headline flex items-center text-primary">
                  <ClipboardList className="mr-2 h-5 w-5" />
                  Categories
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <nav className="flex flex-col p-2 gap-1">
                  {(["Upahar", "Kirana", "Zomato", "Goods"] as GoodsCategory[]).map((cat) => {
                    const Icon = categoryIcons[cat];
                    return (
                      <Button
                        key={cat}
                        variant={activeTab === cat ? "default" : "ghost"}
                        className={cn(
                          "w-full justify-start font-medium",
                          activeTab === cat ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:bg-muted/50"
                        )}
                        onClick={() => setActiveTab(cat)}
                      >
                        <Icon className="mr-3 h-5 w-5" />
                        {cat}
                      </Button>
                    );
                  })}
                </nav>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-accent/20 bg-accent/5 mt-auto">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-headline flex items-center text-accent">
                  <Phone className="mr-2 h-4 w-4" />
                  Sender Info (Default)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">Using company number from settings:</p>
                <p className="text-sm font-bold text-accent mt-1">{companyPhone || "Not set in settings"}</p>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="flex-grow flex flex-col gap-6">
            <Card className="flex-grow shadow-xl border-primary/10 flex flex-col">
              <CardHeader className="bg-muted/20 border-b">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-2xl font-headline text-primary">
                      {activeTab} Inventory Needs
                    </CardTitle>
                    <CardDescription>
                      {activeTab === "Upahar" 
                        ? "Specify quantities for pre-defined bakery items." 
                        : `Type your ${activeTab} requirements in the notepad below.`}
                    </CardDescription>
                  </div>
                  {activeTab === "Upahar" ? <Store className="h-8 w-8 text-primary/30" /> : <StickyNote className="h-8 w-8 text-primary/30" />}
                </div>
              </CardHeader>
              
              <CardContent className="flex-grow p-6">
                {activeTab === "Upahar" ? (
                  <ScrollArea className="h-full max-h-[50vh]">
                    <div className="space-y-4 pr-4">
                      {upaharItems.map((item) => (
                        <div 
                          key={item.name} 
                          className="flex items-center justify-between p-4 bg-muted/10 rounded-xl hover:bg-muted/20 transition-all border border-transparent hover:border-primary/20"
                        >
                          <span className="font-semibold text-lg">{item.name}</span>
                          <div className="flex items-center gap-3">
                            <Button 
                              variant="outline" 
                              size="icon" 
                              className="h-10 w-10 rounded-full"
                              onClick={() => handleUpaharQuantityChange(item.name, -1)}
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <Input 
                              type="number"
                              className="w-20 text-center h-10 font-bold text-lg"
                              value={item.quantity === 0 ? "" : item.quantity}
                              placeholder="0"
                              onChange={(e) => handleUpaharManualQuantityChange(item.name, e.target.value)}
                            />
                            <Button 
                              variant="outline" 
                              size="icon"
                              className="h-10 w-10 rounded-full"
                              onClick={() => handleUpaharQuantityChange(item.name, 1)}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                ) : (
                  <div className="h-full flex flex-col space-y-2">
                    <Label htmlFor="notepad" className="text-sm font-bold flex items-center text-muted-foreground">
                      <StickyNote className="mr-2 h-4 w-4" />
                      {activeTab} Notepad
                    </Label>
                    <Textarea 
                      id="notepad"
                      placeholder={`Type what you need for ${activeTab} here... (e.g. 5kg Sugar, 2 boxes of tissue)`}
                      className="flex-grow min-h-[300px] text-lg font-medium p-6 resize-none focus-visible:ring-primary shadow-inner"
                      value={categoryNotes[activeTab as Exclude<GoodsCategory, "Upahar">]}
                      onChange={(e) => handleNoteChange(e.target.value)}
                    />
                  </div>
                )}
              </CardContent>
              
              <Separator />
              
              <CardFooter className="p-6 bg-muted/5">
                <div className="w-full flex flex-col sm:flex-row gap-6 items-end">
                  <div className="flex-grow grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                    <div className="space-y-2">
                      <Label htmlFor="sender-phone" className="text-sm font-bold flex items-center">
                        <User className="mr-2 h-4 w-4 text-accent" />
                        Sender Phone Number
                      </Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                          id="sender-phone"
                          placeholder="Your number (e.g. 919876543210)" 
                          className="pl-10 h-12"
                          value={senderPhone}
                          onChange={(e) => setSenderPhone(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="target-phone" className="text-sm font-bold flex items-center">
                        <MessageCircle className="mr-2 h-4 w-4 text-primary" />
                        Recipient WhatsApp Number
                      </Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input 
                          id="target-phone"
                          placeholder="Recipient number (e.g. 919876543210)" 
                          className="pl-10 h-12"
                          value={recipientPhone}
                          onChange={(e) => setRecipientPhone(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <Button 
                    className="h-12 px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-lg shadow-lg w-full sm:w-auto flex-shrink-0"
                    onClick={handleSendToWhatsApp}
                  >
                    <Send className="mr-2 h-5 w-5" />
                    Send via WhatsApp
                  </Button>
                </div>
              </CardFooter>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
