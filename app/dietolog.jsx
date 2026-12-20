import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { C } from '../src/theme';
import { Header, PrimaryButton, RecipeImage } from '../src/ui';
import { useApp } from '../src/store';
import { useT } from '../src/i18n';
import { targets, bmi } from '../src/nutrition';
import { MEAL_SLOTS } from '../src/content';
import { dayKey } from '../src/date';
import recipes from '../src/data/recipes.json';
import { useLoc } from '../src/recipeText';

const byType = (type) => recipes.filter((r) => r.type === type);
const TINT = [C.sandSoft, C.greenSoft, C.orangeSoft, C.purpleSoft];

// Kunlik maqsadning mahallar bo'yicha ulushi va porsiya koeffitsiyenti (0.5–3, 0.25 qadam bilan).
const SHARE = [0.25, 0.35, 0.1, 0.3];
function portion(target, slotIndex, recipeKcal) {
  const k = Math.round(((target * SHARE[slotIndex]) / recipeKcal) * 4) / 4;
  return Math.min(3, Math.max(0.5, k));
}

function Ring({ eaten, goal, label, leftLabel }) {
  const r = 48, c = 2 * Math.PI * r, p = Math.min(eaten / goal, 1);
  return (
    <View style={{ width: 112, height: 112 }}>
      <Svg width={112} height={112} accessibilityLabel={label}>
        <Circle cx={56} cy={56} r={r} stroke={C.line} strokeWidth={10} fill="none" />
        <Circle cx={56} cy={56} r={r} stroke={eaten > goal ? C.orange : C.green} strokeWidth={10} fill="none" strokeLinecap="round"
          strokeDasharray={`${c * p} ${c}`} rotation={-90} origin="56,56" />
      </Svg>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ fontSize: 22, fontWeight: '800', color: C.text }}>{Math.max(goal - eaten, 0)}</Text>
        <Text style={{ fontSize: 11, color: C.muted }}>{leftLabel}</Text>
      </View>
    </View>
  );
}

export default function Dietolog() {
  const { state, update } = useApp();
  const t = useT();
  const L = useLoc();
  const today = dayKey();
  const day = state.diet[today] || { eaten: {}, water: 0, picks: {} };
  const tg = targets(state.profile);
  const b = bmi(state.profile);
  const seed = +today.replaceAll('-', '');

  // Har bir mahal uchun retsept id si: foydalanuvchi tanlagani yoki kunga qarab avtomatik.
  const meals = MEAL_SLOTS.map((slot, i) => {
    const pool = byType(slot.type);
    const id = day.picks?.[i] ?? pool[(seed + i * 7) % pool.length].id;
    const r = recipes.find((x) => x.id === id) || pool[0];
    const k = portion(tg.kcal, i, r.kcal);
    return { ...slot, r, k, kcal: Math.round(r.kcal * k), protein: Math.round(r.protein * k) };
  });
  // Yaxlitlash va chegaralar sabab yetishmay qolsa: farqni tushlik, nonushta va kechki ovqatga 0.25 porsiyadan qo'shamiz.
  for (let guard = 0; guard < 40; guard++) {
    const sumNow = meals.reduce((sum, m) => sum + m.kcal, 0);
    if (sumNow >= tg.kcal * 0.95) break;
    const m = [1, 0, 3, 2].map((j) => meals[j]).find((x) => x.k < 3);
    if (!m) break;
    m.k += 0.25;
    m.kcal = Math.round(m.r.kcal * m.k);
    m.protein = Math.round(m.r.protein * m.k);
  }
  const planned = meals.reduce((sum, m) => sum + m.kcal, 0);
  const kcal = meals.reduce((sum, m, i) => sum + (day.eaten[i] ? m.kcal : 0), 0);
  const protein = meals.reduce((sum, m, i) => sum + (day.eaten[i] ? m.protein : 0), 0);

  const setDay = (patch) => update((s) => ({ diet: { ...s.diet, [today]: { ...day, ...patch } } }));
  const swap = (i) => {
    const pool = byType(MEAL_SLOTS[i].type);
    const cur = pool.findIndex((x) => x.id === meals[i].r.id);
    setDay({ picks: { ...(day.picks || {}), [i]: pool[(cur + 1) % pool.length].id }, eaten: { ...day.eaten, [i]: false } });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 40 }}>
        <Header title={t('diet_title')} right={
          <Pressable accessibilityRole="button" accessibilityLabel={t('edit_profile')} onPress={() => router.push('/profile')} style={s.iconBtn}>
            <Ionicons name="person-outline" size={20} color={C.text} />
          </Pressable>
        } />
        <View style={s.card}>
          <Ring eaten={kcal} goal={tg.kcal} leftLabel={t('kcal_left')} label={`${kcal} / ${tg.kcal} ${t('kcal')}`} />
          <View style={{ flex: 1, gap: 8 }}>
            <Text style={s.big}>{kcal} / {tg.kcal} {t('kcal')}</Text>
            <Text style={s.meta}>{t('protein')}: {protein} / {tg.protein} {t('g')}</Text>
            <View style={s.bar}><View style={[s.fill, { width: `${Math.min(protein / tg.protein, 1) * 100}%` }]} /></View>
            {b ? <Text style={s.meta}>{t('bmi', { v: b })}</Text> : null}
          </View>
        </View>

        <Text style={s.h2}>{t('today_ration')} · {planned} {t('kcal')}</Text>
        {meals.map((m, i) => (
          <View key={m.key} style={s.meal}>
            <Pressable style={{ flexDirection: 'row', gap: 12, alignItems: 'center', flex: 1 }} onPress={() => router.push('/recipe/' + m.r.id)} accessibilityRole="link">
              <RecipeImage recipe={m.r} style={[s.thumb, { backgroundColor: TINT[i] }]} iconSize={20} thumb />
              <View style={{ flex: 1 }}>
                <Text style={s.mealT}>{m.time} · {t(m.key)}</Text>
                <Text style={s.meta} numberOfLines={2}>{L(m.r).name}</Text>
                <Text style={s.portion}>{t('portion', { k: m.k })} · {m.kcal} {t('kcal')}</Text>
              </View>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={t('change_meal')} onPress={() => swap(i)} style={s.small}>
              <Ionicons name="shuffle" size={18} color={C.muted} />
            </Pressable>
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: !!day.eaten[i] }} accessibilityLabel={t(m.key)}
              onPress={() => setDay({ eaten: { ...day.eaten, [i]: !day.eaten[i] } })} style={[s.check, day.eaten[i] && { backgroundColor: C.green, borderColor: C.green }]}>
              {day.eaten[i] ? <Ionicons name="checkmark" size={18} color="#fff" /> : null}
            </Pressable>
          </View>
        ))}

        <View style={[s.card, { flexDirection: 'column', alignItems: 'stretch' }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={s.mealT}>{t('water')}</Text><Text style={s.meta}>{t('glasses', { n: day.water, total: tg.water })}</Text>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {Array.from({ length: tg.water }, (_, i) => (
              <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${i + 1}`}
                onPress={() => setDay({ water: i + 1 === day.water ? i : i + 1 })}
                style={[s.glass, { backgroundColor: i < day.water ? C.water : '#E6EEF2' }]} />
            ))}
          </View>
        </View>

        <PrimaryButton label={t('ask_ai_btn')} icon="sparkles"
          onPress={() => router.push({ pathname: '/(tabs)/ai', params: { q: t('ask_ai_diet', { eaten: kcal, kcal: tg.kcal }), mode: 'diet', n: String(Date.now()) } })} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  iconBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 18, flexDirection: 'row', gap: 18, alignItems: 'center' },
  big: { fontSize: 18, fontWeight: '800', color: C.text },
  meta: { fontSize: 12, color: C.muted },
  bar: { height: 6, borderRadius: 3, backgroundColor: C.line },
  fill: { height: 6, borderRadius: 3, backgroundColor: C.green },
  h2: { fontSize: 17, fontWeight: '700', color: C.text },
  meal: { backgroundColor: '#fff', borderRadius: 18, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  thumb: { width: 52, height: 52, borderRadius: 12 },
  mealT: { fontSize: 14, fontWeight: '700', color: C.text },
  portion: { fontSize: 12, fontWeight: '700', color: C.green, marginTop: 2 },
  small: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  check: { width: 36, height: 36, borderRadius: 11, borderWidth: 2, borderColor: '#C5D6CB', alignItems: 'center', justifyContent: 'center' },
  glass: { width: 34, height: 44, borderRadius: 10 },
});
