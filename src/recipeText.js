import { useApp } from './store';

// Retsept matnini tanlangan tilda qaytaradi. Tarjima bo'lmasa — o'zbekcha.
export function loc(r, lang) {
  const tr = r && lang && lang !== 'uz' ? r[lang] : null;
  return {
    name: tr?.name || r.name,
    ingredients: tr?.ingredients || r.ingredients,
    steps: tr?.steps || r.steps,
  };
}

export function useLoc() {
  const lang = useApp()?.state?.lang || 'uz';
  return (r) => loc(r, lang);
}
