
'use server';
/**
 * @fileOverview A flow to simulate sending daily sales reports via email.
 *
 * - sendDailyReport - A function that handles report simulation.
 * - SendDailyReportInput - The input type for the sendDailyReport function.
 * - SendDailyReportOutput - The return type for the sendDailyReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SendDailyReportInputSchema = z.object({
  emails: z.array(z.string().email()).describe('The list of email addresses to send the report to.'),
  totalRevenue: z.number().describe('The total revenue for the day.'),
  salesCount: z.number().describe('The total number of sales for the day.'),
  companyName: z.string().describe('The name of the company.'),
});
export type SendDailyReportInput = z.infer<typeof SendDailyReportInputSchema>;

const SendDailyReportOutputSchema = z.object({
  success: z.boolean().describe('Whether the report was successfully "sent".'),
  message: z.string().describe('Status message.'),
});
export type SendDailyReportOutput = z.infer<typeof SendDailyReportOutputSchema>;

export async function sendDailyReport(input: SendDailyReportInput): Promise<SendDailyReportOutput> {
  return sendDailyReportFlow(input);
}

const sendDailyReportFlow = ai.defineFlow(
  {
    name: 'sendDailyReportFlow',
    inputSchema: SendDailyReportInputSchema,
    outputSchema: SendDailyReportOutputSchema,
  },
  async input => {
    // In a real application, you would use an email service here.
    // For this prototype, we simulate the logic and log the report.
    console.log(`[DAILY REPORT TRIGGERED for ${input.companyName}]`);
    console.log(`Sending to: ${input.emails.join(', ')}`);
    console.log(`Daily Total: ₹${input.totalRevenue.toFixed(2)} (${input.salesCount} sales)`);

    return {
      success: true,
      message: `Successfully simulated sending report to ${input.emails.length} recipients.`,
    };
  }
);
