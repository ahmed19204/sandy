'use server';
/**
 * @fileOverview A Genkit flow for adapting mini-game difficulty based on Sandy's performance.
 *
 * - adaptMiniGameDifficulty - A function that handles the mini-game difficulty adaptation process.
 * - AdaptMiniGameDifficultyInput - The input type for the adaptMiniGameDifficulty function.
 * - AdaptMiniGameDifficultyOutput - The return type for the adaptMiniGameDifficulty function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdaptMiniGameDifficultyInputSchema = z.object({
  totalTasksCompleted: z.number().describe('Total number of tasks Sandy has completed successfully.'),
  totalTasksFailed: z.number().describe('Total number of tasks Sandy has failed or skipped.'),
  averageMiniGameScore: z.number().describe('Average score Sandy achieves in mini-games.'),
  lastMiniGameOutcome: z.enum(['win', 'loss']).describe('Outcome of the most recent mini-game.'),
  currentDifficulty: z.enum(['easy', 'medium', 'hard']).describe('The current difficulty level of the mini-game.'),
});
export type AdaptMiniGameDifficultyInput = z.infer<typeof AdaptMiniGameDifficultyInputSchema>;

const AdaptMiniGameDifficultyOutputSchema = z.object({
  newDifficulty: z.enum(['easy', 'medium', 'hard']).describe('The recommended new difficulty level for the mini-game.'),
  reasoning: z.string().describe('Explanation for the suggested difficulty adjustment.'),
});
export type AdaptMiniGameDifficultyOutput = z.infer<typeof AdaptMiniGameDifficultyOutputSchema>;

export async function adaptMiniGameDifficulty(input: AdaptMiniGameDifficultyInput): Promise<AdaptMiniGameDifficultyOutput> {
  return adaptMiniGameDifficultyFlow(input);
}

const adaptMiniGameDifficultyPrompt = ai.definePrompt({
  name: 'adaptMiniGameDifficultyPrompt',
  input: {schema: AdaptMiniGameDifficultyInputSchema},
  output: {schema: AdaptMiniGameDifficultyOutputSchema},
  prompt: `You are a game difficulty adjustment AI. Your goal is to analyze Sandy's performance data and suggest a new mini-game difficulty level to keep her engaged, challenged, but not frustrated. The difficulty should adapt subtly. Avoid drastic changes.

Consider the following guidelines:
- If Sandy is consistently winning and her average score is high relative to the current difficulty, consider increasing difficulty slightly.
- If Sandy is frequently losing or her average score is low relative to the current difficulty, consider decreasing difficulty slightly.
- If the current difficulty is already 'hard', only decrease it if performance is consistently poor.
- If the current difficulty is 'easy', only increase it if performance is consistently excellent.
- Avoid making the game too easy or too hard; maintain a balance to keep Sandy motivated.

Sandy's Performance Data:
Total Tasks Completed: {{{totalTasksCompleted}}}
Total Tasks Failed: {{{totalTasksFailed}}}
Average Mini-Game Score: {{{averageMiniGameScore}}}
Last Mini-Game Outcome: {{{lastMiniGameOutcome}}}
Current Difficulty: {{{currentDifficulty}}}`,
});

const adaptMiniGameDifficultyFlow = ai.defineFlow(
  {
    name: 'adaptMiniGameDifficultyFlow',
    inputSchema: AdaptMiniGameDifficultyInputSchema,
    outputSchema: AdaptMiniGameDifficultyOutputSchema,
  },
  async input => {
    const {output} = await adaptMiniGameDifficultyPrompt(input);
    return output!;
  }
);
