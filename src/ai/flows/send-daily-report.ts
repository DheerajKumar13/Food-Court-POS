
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
    // NOTE: In a production environment, you would integrate with an email provider (e.g., SendGrid, Mailgun).
    // For this prototype, we simulate the logic and log the detailed report to the system logs.
    const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    
    console.log(`--- [DAILY SALES REPORT SIMULATION] ---`);
    console.log(`Triggered At (IST): ${timestamp}`);
    console.log(`Company: ${input.companyName}`);
    console.log(`Recipients: ${input.emails.join(', ')}`);
    console.log(`Daily Total Revenue: ₹${input.totalRevenue.toFixed(2)}`);
    console.log(`Number of Sales: ${input.salesCount}`);
    console.log(`----------------------------------------`);

    return {
      success: true,
      message: `Daily report for ${input.companyName} successfully simulated for ${input.emails.length} recipients. Check system logs for details.`,
    };
  }
);
