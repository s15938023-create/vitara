// Kunlik kaloriya va oqsil maqsadi: Mifflin–St Jeor formulasi + faollik koeffitsiyenti.
export const ACTIVITY = { low: 1.2, light: 1.375, medium: 1.55, high: 1.725 };
export const GOALS = { lose: -500, keep: 0, gain: 300 };

export const ADULT_AGE = 18;
export const isMinor = (p) => !!p && p.age < ADULT_AGE;
export const UNDERWEIGHT_BMI = 18.5;
export const isUnderweight = (p) => {
  if (!p?.weight || !p?.height) return false;
  return p.weight / (p.height / 100) ** 2 < UNDERWEIGHT_BMI;
};

export function targets(p) {
  if (!p || !p.weight || !p.height || !p.age) return { kcal: 2000, protein: 100, water: 8, bmr: null };
  // 18 yoshgacha kaloriya kamaytirilmaydi va oshirilmaydi: o'sish davrida faqat saqlash rejimi.
  if (isMinor(p)) p = { ...p, goal: 'keep' };
  // Vazni me'yordan past odamga kaloriya kamaytirilmaydi.
  if (isUnderweight(p) && p.goal === 'lose') p = { ...p, goal: 'keep' };
  const base = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'f' ? -161 : 5);
  const tdee = base * (ACTIVITY[p.activity] ?? 1.375);
  let kcal = Math.round((tdee + (GOALS[p.goal] ?? 0)) / 10) * 10;
  // Xavfsiz pastki chegara: juda kam kaloriya tavsiya qilinmaydi.
  kcal = Math.max(kcal, isMinor(p) ? (p.sex === 'f' ? 1800 : 2000) : (p.sex === 'f' ? 1200 : 1500));
  const protein = Math.round(p.weight * (p.goal === 'keep' ? 1.2 : 1.6));
  const water = Math.min(12, Math.max(6, Math.round((p.weight * 30) / 250)));
  return { kcal, protein, water, bmr: Math.round(base) };
}

export function bmi(p) {
  if (!p?.weight || !p?.height) return null;
  return Math.round((p.weight / (p.height / 100) ** 2) * 10) / 10;
}

// Profil qiymatlarini tekshiradi; xato bo'lsa i18n kaliti qaytaradi.
export function validateProfile(p) {
  if (!(p.age >= 14 && p.age <= 100)) return 'err_age';
  if (!(p.height >= 120 && p.height <= 230)) return 'err_height';
  if (!(p.weight >= 30 && p.weight <= 300)) return 'err_weight';
  return null;
}
