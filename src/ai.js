import Constants from 'expo-constants';

// API kaliti ilovada saqlanmaydi: ilova o'zingizning serveringizga (server/ papka) so'rov yuboradi.
// APP_TOKEN — server bilan ilova o'rtasidagi umumiy kalit (Claude API kaliti emas). Uni EAS secrets yoki .env orqali bering.
const AI_URL = process.env.EXPO_PUBLIC_AI_URL || Constants.expoConfig?.extra?.aiUrl;
const APP_TOKEN = process.env.EXPO_PUBLIC_APP_TOKEN || Constants.expoConfig?.extra?.appToken || '';

export const MAX_LEN = 1000;
export const MODES = ['all', 'diet', 'psy', 'coach'];

export class LimitError extends Error {}

export async function askAI({ messages, mode, lang, profile, deviceId }) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 45000);
  try {
    const res = await fetch(AI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-App-Token': APP_TOKEN, 'X-Device-Id': deviceId || '' },
      body: JSON.stringify({ messages: messages.slice(-16), mode, lang, profile }),
      signal: ctrl.signal,
    });
    if (res.status === 429) throw new LimitError('limit');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if (typeof data.reply !== 'string') throw new Error('empty');
    return data.reply;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('timeout');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
