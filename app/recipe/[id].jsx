import { useState } from 'react';
import { ScrollView, View, Text, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { C, sectionColor } from '../../src/theme';
import { Header, PrimaryButton, RecipeImage, Segmented } from '../../src/ui';
import { useApp } from '../../src/store';
import { useT } from '../../src/i18n';
import recipes from '../../src/data/recipes.json';
import { useLoc } from '../../src/recipeText';

export default function Recipe() {
  const { id } = useLocalSearchParams();
  const { state, update } = useApp();
  const t = useT();
  const L = useLoc();
  const r = recipes.find((x) => String(x.id) === String(id));
  const [tab, setTab] = useState('ingr');
  const [step, setStep] = useState(-1);
  const [added, setAdded] = useState(false);

  if (!r) {
    return (
      <SafeAreaView style={{ flex: 1, padding: 20, backgroundColor: C.bg }}>
        <Header title="" />
        <Text style={{ color: C.muted }}>{t('not_found')}</Text>
      </SafeAreaView>
    );
  }
  const col = sectionColor[r.section];
  const tx = L(r);
  const isFav = state.favorites.includes(r.id);
  const toggleFav = () => update((s) => ({ favorites: isFav ? s.favorites.filter((x) => x !== r.id) : [...s.favorites, r.id] }));
  const addToShopping = () => {
    update((s) => {
      const have = new Set(s.shopping.map((x) => x.text));
      const extra = tx.ingredients.filter((x) => !have.has(x)).map((text, i) => ({ id: Date.now() + '-' + i, text, done: false }));
      return { shopping: [...s.shopping, ...extra] };
    });
    setAdded(true);
  };
  const stats = [[r.kcal, t('kcal')], [r.protein + ' ' + t('g'), t('protein')], [r.minutes, t('minutes')], [r.servings, t('servings')]];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120, gap: 16 }}>
        <Header title="" right={
          <Pressable accessibilityRole="button" accessibilityLabel={isFav ? t('fav_remove') : t('fav_add')} onPress={toggleFav} style={s.fav}>
            <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={22} color={isFav ? '#D9485F' : C.text} />
          </Pressable>
        } />
        <RecipeImage recipe={r} style={s.hero} iconSize={64} />
        <Text style={[s.kicker, { color: col.fg }]}>{t('sec_' + r.section).toUpperCase()} · {t('type_' + r.type).toUpperCase()}{r.veg ? ' · ' + t('vegetarian').toUpperCase() : ''}</Text>
        <Text style={s.h1}>{tx.name}</Text>
        <View style={s.stats}>
          {stats.map(([v, l]) => (
            <View key={l} style={s.stat}><Text style={s.statV}>{v}</Text><Text style={s.statL}>{l}</Text></View>
          ))}
        </View>
        <Segmented value={tab} onChange={setTab} items={[{ value: 'ingr', label: t('ingredients') }, { value: 'steps', label: t('steps') }]} />
        {tab === 'ingr' ? (
          <View>
            {tx.ingredients.map((x) => <Text key={x} style={s.ingr}>{x}</Text>)}
            <Pressable accessibilityRole="button" onPress={addToShopping} style={s.shop}>
              <Ionicons name={added ? 'checkmark-circle' : 'cart-outline'} size={20} color={C.green} />
              <Text style={s.shopText}>{added ? t('added_to_shopping') : t('add_to_shopping')}</Text>
            </Pressable>
          </View>
        ) : tx.steps.map((x, i) => (
          <View key={i} style={[s.step, step === i && { backgroundColor: C.greenSoft }]}>
            <Text style={s.stepN}>{i + 1}</Text>
            <Text style={s.stepT}>{x}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={s.bottom}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('ai_label')} style={s.aiBtn}
          onPress={() => router.push({ pathname: '/(tabs)/ai', params: { q: t('ask_ai_recipe', { name: tx.name }), n: String(Date.now()) } })}>
          <Ionicons name="sparkles" size={22} color={C.green} />
        </Pressable>
        <PrimaryButton style={{ flex: 1 }}
          label={step < 0 ? t('start_cooking') : step < tx.steps.length - 1 ? t('next_step') : t('ready')}
          onPress={() => { setTab('steps'); setStep((p) => (p < tx.steps.length - 1 ? p + 1 : -1)); }} />
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  fav: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  hero: { height: 220, width: '100%', borderRadius: 24, marginTop: -8 },
  kicker: { fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  h1: { fontSize: 24, fontWeight: '800', color: C.text, marginTop: -8 },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, backgroundColor: '#fff', borderRadius: 14, paddingVertical: 10, alignItems: 'center' },
  statV: { fontSize: 16, fontWeight: '800', color: C.text },
  statL: { fontSize: 11, color: C.muted },
  ingr: { fontSize: 15, color: C.text, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line },
  shop: { flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 48, marginTop: 8 },
  shopText: { color: C.green, fontWeight: '700' },
  step: { flexDirection: 'row', gap: 12, padding: 10, borderRadius: 14 },
  stepN: { width: 28, height: 28, borderRadius: 8, backgroundColor: C.greenSoft, color: C.green, fontWeight: '800', textAlign: 'center', lineHeight: 28 },
  stepT: { flex: 1, fontSize: 15, lineHeight: 22, color: C.text },
  bottom: { position: 'absolute', left: 20, right: 20, bottom: 24, flexDirection: 'row', gap: 10 },
  aiBtn: { width: 56, height: 56, borderRadius: 18, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
});
