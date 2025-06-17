// Sales Recommendations Flow
'use server';

/**
 * @fileOverview Recommends popular or frequently bought-together items based on past sales data.
 *
 * - getSalesRecommendations - A function that retrieves sales recommendations.
 * - SalesRecommendationsInput - The input type for the getSalesRecommendations function.
 * - SalesRecommendationsOutput - The return type for the getSalesRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SalesRecommendationsInputSchema = z.object({
  cartItems: z
    .array(z.string())
    .describe('The list of item names currently in the cart.'),
  historicalSalesData: z
    .string()
    .describe('Historical sales data in JSON format.'),
});
export type SalesRecommendationsInput = z.infer<typeof SalesRecommendationsInputSchema>;

const SalesRecommendationsOutputSchema = z.object({
  recommendedItems: z
    .array(z.string())
    .describe('A list of recommended item names.'),
  reasoning: z
    .string()
    .describe('The reasoning behind the recommendations.'),
});
export type SalesRecommendationsOutput = z.infer<typeof SalesRecommendationsOutputSchema>;

export async function getSalesRecommendations(input: SalesRecommendationsInput): Promise<SalesRecommendationsOutput> {
  return salesRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'salesRecommendationsPrompt',
  input: {schema: SalesRecommendationsInputSchema},
  output: {schema: SalesRecommendationsOutputSchema},
  prompt: `You are a sales expert. Given the current items in the cart and historical sales data, recommend items to the customer.

Current cart items: {{cartItems}}

Historical sales data: {{historicalSalesData}}

Consider popular items, frequently bought-together items, and trending items. Explain your reasoning.

Format your output as a JSON object with "recommendedItems" (array of item names) and "reasoning" (explanation).
`,
});

const salesRecommendationsFlow = ai.defineFlow(
  {
    name: 'salesRecommendationsFlow',
    inputSchema: SalesRecommendationsInputSchema,
    outputSchema: SalesRecommendationsOutputSchema,
  },
  async input => {
    try {
      const {output} = await prompt(input);
      return output!;
    } catch (error) {
      console.error('Error in salesRecommendationsFlow:', error);
      throw error;
    }
  }
);
