"use client";

import { useEffect, useState } from 'react';
import { usePos } from '@/context/PosContext';
import { getSalesRecommendations, SalesRecommendationsOutput } from '@/ai/flows/sales-recommendations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, Lightbulb, PlusCircle, ShoppingBag, Zap } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

export function SalesRecommendations() {
  const { cart, items: allItems, historicalSalesDataString, addToCart } = usePos();
  const [recommendations, setRecommendations] = useState<SalesRecommendationsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchRecommendations = async () => {
      if (cart.length === 0 && !historicalSalesDataString) { // Don't fetch if no cart and no history
        setRecommendations(null);
        return;
      }
      
      setIsLoading(true);
      setError(null);
      try {
        const cartItemNames = cart.map(item => item.name);
        const result = await getSalesRecommendations({
          cartItems: cartItemNames,
          historicalSalesData: historicalSalesDataString || JSON.stringify([]), // Ensure valid JSON string
        });
        setRecommendations(result);
      } catch (e) {
        console.error("Failed to fetch sales recommendations:", e);
        setError("Could not load recommendations at this time.");
        toast({
          variant: "destructive",
          title: "AI Recommendation Error",
          description: "Failed to fetch sales recommendations. Please try again later.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    // Fetch recommendations when cart changes or historical data changes
    // Debounce or limit frequency if this becomes too chatty
    const timerId = setTimeout(fetchRecommendations, 500); // Simple debounce
    return () => clearTimeout(timerId);

  }, [cart, historicalSalesDataString, toast]);

  const handleAddRecommendedItem = (itemName: string) => {
    const itemToAdd = allItems.find(item => item.name === itemName);
    if (itemToAdd) {
      addToCart(itemToAdd, 1);
    } else {
      toast({
        variant: "destructive",
        title: "Item Not Found",
        description: `Could not find "${itemName}" in the product list.`,
      });
    }
  };

  if (isLoading) {
    return (
      <Card className="mt-6 shadow-lg animate-subtle-pulse">
        <CardHeader>
          <CardTitle className="flex items-center text-lg font-headline text-accent">
            <Lightbulb className="mr-2 h-5 w-5 animate-pulse" /> AI Suggestions Loading...
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 p-4">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <div className="flex space-x-2 pt-2">
            <Skeleton className="h-8 w-24 rounded-md" />
            <Skeleton className="h-8 w-24 rounded-md" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error && !recommendations) { // Show error only if there are no recommendations to display
    return (
      <Card className="mt-6 border-destructive bg-destructive/10">
        <CardHeader>
          <CardTitle className="flex items-center text-destructive-foreground text-lg font-headline">
            <AlertCircle className="mr-2 h-5 w-5" /> Error
          </CardTitle>
        </CardHeader>
        <CardContent className="text-destructive-foreground/80 p-4">
          {error}
        </CardContent>
      </Card>
    );
  }
  
  if (!recommendations || recommendations.recommendedItems.length === 0) {
    return (
       <Card className="mt-6 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center text-lg font-headline text-accent">
            <Zap className="mr-2 h-5 w-5" /> AI Powered Suggestions
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground p-4">
          Add items to your cart or complete a few sales to see personalized recommendations here!
        </CardContent>
      </Card>
    );
  }


  return (
    <Card className="mt-6 shadow-lg border-2 border-accent/50">
      <CardHeader className="bg-accent/10">
        <CardTitle className="flex items-center text-lg font-headline text-accent">
          <Lightbulb className="mr-2 h-5 w-5" /> You Might Also Like...
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4">
        <p className="text-sm text-muted-foreground mb-3 italic">{recommendations.reasoning}</p>
        <ul className="space-y-2">
          {recommendations.recommendedItems.map((itemName, index) => (
            <li key={index} className="flex justify-between items-center p-2 bg-background rounded-md hover:bg-muted/50 transition-colors duration-150">
              <span className="text-sm font-medium flex items-center">
                <ShoppingBag className="h-4 w-4 mr-2 text-primary" />
                {itemName}
              </span>
              <Button size="sm" variant="outline" onClick={() => handleAddRecommendedItem(itemName)} aria-label={`Add ${itemName} to cart`}>
                <PlusCircle className="h-4 w-4 mr-1" /> Add
              </Button>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
