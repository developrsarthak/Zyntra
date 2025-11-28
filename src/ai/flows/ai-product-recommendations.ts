'use server';
/**
 * @fileOverview Provides personalized product recommendations based on user browsing and purchase history.
 *
 * - getAIProductRecommendations - A function that returns product recommendations.
 * - AIProductRecommendationsInput - The input type for the getAIProductRecommendations function.
 * - AIProductRecommendationsOutput - The return type for the getAIProductRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIProductRecommendationsInputSchema = z.object({
  viewingHistory: z
    .array(z.string())
    .describe('An array of product IDs representing the user viewing history.'),
  purchaseHistory: z
    .array(z.string())
    .describe('An array of product IDs representing the user purchase history.'),
  numberOfRecommendations: z
    .number()
    .default(5)
    .describe('The number of product recommendations to return.'),
});
export type AIProductRecommendationsInput = z.infer<
  typeof AIProductRecommendationsInputSchema
>;

const AIProductRecommendationsOutputSchema = z.object({
  productRecommendations: z
    .array(z.string())
    .describe('An array of product IDs representing the product recommendations.'),
});
export type AIProductRecommendationsOutput = z.infer<
  typeof AIProductRecommendationsOutputSchema
>;

export async function getAIProductRecommendations(
  input: AIProductRecommendationsInput
): Promise<AIProductRecommendationsOutput> {
  return aiProductRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiProductRecommendationsPrompt',
  input: {schema: AIProductRecommendationsInputSchema},
  output: {schema: AIProductRecommendationsOutputSchema},
  prompt: `You are an expert product recommendation engine.

  Based on the user's viewing history and purchase history, you will recommend products that the user might be interested in.

  Return {{numberOfRecommendations}} product recommendations.

  Viewing History: {{viewingHistory}}
  Purchase History: {{purchaseHistory}}`,
});

const aiProductRecommendationsFlow = ai.defineFlow(
  {
    name: 'aiProductRecommendationsFlow',
    inputSchema: AIProductRecommendationsInputSchema,
    outputSchema: AIProductRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
