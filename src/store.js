import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Ilovaning barcha shaxsiy ma'lumotlari bitta joyda saqlanadi.
// Shu sababli zaxira nusxa (backup) ham bitta JSON bo'ladi.
const KEY = 'vitara:v2';
const VERSION = 2;

export const EMPTY = {
  version: VERSION,
  lang: null,            // 'uz' | 'ru' | 'en'
  onboarded: false,
  profile: null,         // { sex, age, height, weight, activity, goal }
  diet: {},              // { [dayKey]: { eaten: {mealIndex: true}, water: n } }
  mood: {},              // { [dayKey]: 1..5 }
  trainer: { level: 1, done: {}, day: null, history: {} },
  favorites: [],         // recipe ids
  shopping: [],          // [{ id, text, done }]
  chat: [],              // [{ role, content }]
  deviceId: null,
};

const Ctx = createContext(null);

// Har bir maydon turini tekshiradi: noto'g'ri qiymat o'rniga standart qiymat qo'yiladi.
// Shu sababli buzilgan zaxira nusxa yoki eski versiya ma'lumoti ilovani ishdan chiqarmaydi.
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const num = (v, lo, hi) => (Number.isFinite(+v) && +v >= lo && +v <= hi ? +v : null);
const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : null);

function cleanProfile(p) {
  if (!isObj(p)) return null;
  const age = num(p.age, 14, 100), height = num(p.height, 120, 230), weight = num(p.weight, 30, 300);
  if (age == null || height == null || weight == null) return null;
  return {
    sex: p.sex === 'f' ? 'f' : 'm', age, height, weight,
    activity: ['low', 'light', 'medium', 'high'].includes(p.activity) ? p.activity : 'light',
    goal: ['lose', 'keep', 'gain'].includes(p.goal) ? p.goal : 'keep',
  };
}

function cleanMap(m, fn) {
  if (!isObj(m)) return {};
  const out = {};
  for (const k of Object.keys(m).slice(-400)) if (/^\d{4}-\d{2}-\d{2}$/.test(k)) { const v = fn(m[k]); if (v != null) out[k] = v; }
  return out;
}

function migrate(raw) {
  if (!isObj(raw)) return { ...EMPTY };
  const tr = isObj(raw.trainer) ? raw.trainer : {};
  return {
    ...EMPTY,
    version: VERSION,
    lang: ['uz', 'ru', 'en'].includes(raw.lang) ? raw.lang : null,
    onboarded: raw.onboarded === true,
    profile: cleanProfile(raw.profile),
    diet: cleanMap(raw.diet, (d) => (isObj(d) ? {
      eaten: isObj(d.eaten) ? Object.fromEntries(Object.entries(d.eaten).filter(([k, v]) => /^[0-3]$/.test(k)).map(([k, v]) => [k, v === true])) : {},
      water: num(d.water, 0, 20) ?? 0,
      picks: isObj(d.picks) ? Object.fromEntries(Object.entries(d.picks).filter(([k, v]) => /^[0-3]$/.test(k) && Number.isInteger(v))) : {},
    } : null)),
    mood: cleanMap(raw.mood, (v) => num(v, 1, 5)),
    trainer: {
      level: [0, 1, 2].includes(tr.level) ? tr.level : 1,
      day: str(tr.day, 10),
      done: isObj(tr.done) ? Object.fromEntries(Object.entries(tr.done).map(([k, v]) => [k, v === true])) : {},
      history: cleanMap(tr.history, (v) => num(v, 0, 50)),
    },
    favorites: Array.isArray(raw.favorites) ? [...new Set(raw.favorites.filter(Number.isInteger))].slice(0, 300) : [],
    shopping: Array.isArray(raw.shopping) ? raw.shopping.filter((x) => isObj(x) && typeof x.text === 'string')
      .slice(0, 300).map((x, i) => ({ id: str(x.id, 40) || 'i' + i, text: x.text.slice(0, 120), done: x.done === true })) : [],
    chat: Array.isArray(raw.chat) ? raw.chat.filter((m) => isObj(m) && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .slice(-60).map((m) => ({ role: m.role, content: m.content.slice(0, 6000), ...(m.error ? { error: true } : {}) })) : [],
    deviceId: str(raw.deviceId, 64),
  };
}

export function AppProvider({ children }) {
  const [state, setState] = useState(null);
  const saveTimer = useRef(null);

  useEffect(() => {
    (async () => {
      let s;
      try {
        const raw = await AsyncStorage.getItem(KEY);
        s = migrate(raw ? JSON.parse(raw) : null);
      } catch {
        s = { ...EMPTY };
      }
      if (!s.deviceId) s.deviceId = Math.random().toString(36).slice(2) + Date.now().toString(36);
      setState(s);
    })();
  }, []);

  useEffect(() => {
    if (!state) return;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
    }, 250);
  }, [state]);

  const api = useMemo(() => ({
    state,
    update: (fn) => setState((s) => ({ ...s, ...fn(s) })),
    exportData: () => {
      const { deviceId, ...rest } = state;
      return JSON.stringify(rest);
    },
    importData: (text) => {
      const parsed = JSON.parse(text);
      if (!isObj(parsed) || !('favorites' in parsed || 'profile' in parsed)) throw new Error('bad');
      const next = migrate(parsed);
      if (!next.profile) throw new Error('bad');
      setState((s) => ({ ...next, lang: next.lang || s.lang, deviceId: s.deviceId, onboarded: true }));
    },
    reset: () => setState((s) => ({ ...EMPTY, deviceId: s.deviceId })),
  }), [state]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useApp() {
  return useContext(Ctx);
}
