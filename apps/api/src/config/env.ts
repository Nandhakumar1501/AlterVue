import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });

export const env = {
  port: Number(process.env.PORT ?? 4000),
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  maxConcurrentScans: Math.max(1, Number(process.env.MAX_CONCURRENT_SCANS ?? 1)),
  scanTimeoutMs: Number(process.env.SCAN_TIMEOUT_MS ?? 45000),
  screenshotRetentionDays: Number(process.env.SCREENSHOT_RETENTION_DAYS ?? 7),
  supabaseUrl: process.env.SUPABASE_URL ?? '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  geminiApiKey: process.env.GEMINI_API_KEY ?? '',
  geminiModel: process.env.GEMINI_MODEL ?? 'gemini-2.0-flash',
  dataDir: path.resolve(__dirname, '../../data'),
  screenshotsDir: path.resolve(__dirname, '../../screenshots'),
  reportsDir: path.resolve(__dirname, '../../reports'),
};
