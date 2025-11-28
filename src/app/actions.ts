'use server';

import {
  generateProductCaption,
  type GenerateProductCaptionInput,
} from '@/ai/flows/ai-generated-product-captions';
import type { Product } from '@/lib/types';

export async function getShareableProductCaption(
  product: Product,
  finalPrice: number
) {
  try {
    const aiInput: GenerateProductCaptionInput = {
      productName: product.name,
      productDescription: product.description,
      productFeatures: `Available in sizes: ${product.sizes.join(
        ', '
      )}. Colors: ${product.colors.join(', ')}.`,
      targetAudience: 'Fashion-conscious online shoppers',
      sellingPoints: 'High-quality material and modern design.',
      platform: 'WhatsApp',
    };

    const result = await generateProductCaption(aiInput);

    const formattedMessage = `
✨ Check out this amazing product from Resellify! ✨

*${product.name}*

${result.caption}

*Your Final Price: ₹${finalPrice.toFixed(2)}*

Click here to view product: [Link to product will be added here]

Happy Selling! 💸
    `;
    return { success: true, message: formattedMessage.trim() };
  } catch (error) {
    console.error('Error generating caption:', error);
    return { success: false, message: 'Failed to generate a caption. You can still share the product details.' };
  }
}
