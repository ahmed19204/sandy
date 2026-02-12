'use server';
/**
 * @fileOverview A Genkit flow for generating encouraging messages for Sandy.
 *
 * - generateEncouragingMessage - A function that generates an encouraging message for Sandy.
 * - GenerateEncouragingMessageInput - The input type for the generateEncouragingMessage function.
 * - GenerateEncouragingMessageOutput - The return type for the generateEncouragingMessage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateEncouragingMessageInputSchema = z.object({
  taskTitle: z.string().describe('The title of the task Sandy just completed.'),
  pointsEarned: z.number().describe('The number of points Sandy earned for completing the task.'),
});
export type GenerateEncouragingMessageInput = z.infer<typeof GenerateEncouragingMessageInputSchema>;

const GenerateEncouragingMessageOutputSchema = z.object({
  message: z.string().describe('An encouraging message for Sandy.'),
});
export type GenerateEncouragingMessageOutput = z.infer<typeof GenerateEncouragingMessageOutputSchema>;

export async function generateEncouragingMessage(input: GenerateEncouragingMessageInput): Promise<GenerateEncouragingMessageOutput> {
  return generateEncouragingMessageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateEncouragingMessagePrompt',
  input: {schema: GenerateEncouragingMessageInputSchema},
  output: {schema: GenerateEncouragingMessageOutputSchema},
  prompt: `You are a cheerful and encouraging assistant for a little girl named Sandy.

Sandy has just completed a task named "{{{taskTitle}}}" and earned {{{pointsEarned}}} points.

Generate a short, positive, and enthusiastic message to praise Sandy for her achievement. Make it sound like it's coming from a friendly character, full of joy and excitement. Incorporate her name and the task she completed. Keep it under 20 words.

Example:
"Wow, Sandy! You totally aced {{{taskTitle}}} and earned {{{pointsEarned}}} points! You're the best!"`,
});

const generateEncouragingMessageFlow = ai.defineFlow(
  {
    name: 'generateEncouragingMessageFlow',
    inputSchema: GenerateEncouragingMessageInputSchema,
    outputSchema: GenerateEncouragingMessageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
