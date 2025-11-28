import {createApp} from '@genkit-ai/next';
import http from 'http';

import '@/ai/dev';

export const {GET, POST, OPTIONS} = createApp({
  allowOrigins: true,
});
