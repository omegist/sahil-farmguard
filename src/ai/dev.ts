import { config } from 'dotenv';
config();

import '@/ai/flows/ai-prescription-scanner.ts';
import '@/ai/flows/compliance-reporting.ts';
import '@/ai/flows/smart-mrl-alerts.ts';
import '@/ai/flows/voice-to-text-input.ts';