'use server';
/**
 * @fileOverview AI-powered product caption generation for resellers.
 *
 * - generateProductCaption - A function that generates product descriptions and social media captions.
 * - GenerateProductCaptionInput - The input type for the generateProductCaption function.
 * - GenerateProductCaptionOutput - The return type for the generateProductCaption function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateProductCaptionInputSchema = z.object({
  productName: z.string().describe('The name of the product.'),
  productDescription: z.string().describe('A detailed description of the product.'),
  productFeatures: z.string().describe('Key features of the product.'),
  targetAudience: z.string().describe('The target audience for the product (e.g., young adults, professionals).'),
  sellingPoints: z.string().describe('Unique selling points of the product.'),
  platform: z.string().describe('The social media platform the caption is for (e.g., WhatsApp, Instagram).'),
});
export type GenerateProductCaptionInput = z.infer<typeof GenerateProductCaptionInputSchema>;

const GenerateProductCaptionOutputSchema = z.object({
  caption: z.string().describe('A professional and engaging product description and social media caption.'),
});
export type GenerateProductCaptionOutput = z.infer<typeof GenerateProductCaptionOutputSchema>;

export async function generateProductCaption(input: GenerateProductCaptionInput): Promise<GenerateProductCaptionOutput> {
  return generateProductCaptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateProductCaptionPrompt',
  input: {schema: GenerateProductCaptionInputSchema},
  output: {schema: GenerateProductCaptionOutputSchema},
  prompt: `You are an expert marketing copywriter specializing in crafting compelling product descriptions and social media captions for resellers.

  Given the following product information, create a professional and engaging caption optimized for {{{platform}}}. Highlight the unique selling points and appeal to the specified target audience.

  Product Name: {{{productName}}}
  Description: {{{productDescription}}}
  Features: {{{productFeatures}}}
  Target Audience: {{{targetAudience}}}
  Selling Points: {{{sellingPoints}}}

  Caption:`,
});

const generateProductCaptionFlow = ai.defineFlow(
  {
    name: 'generateProductCaptionFlow',
    inputSchema: GenerateProductCaptionInputSchema,
    outputSchema: GenerateProductCaptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
