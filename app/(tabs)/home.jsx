import { useState } from 'react';
import { ScrollView, View, Text, StyleSheet, Pressable, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { C, R } from '../../src/theme';
import { useApp } from '../../src/store';
import { useT } from '../../src/i18n';
import { RecipeImage } from '../../src/ui';
import { targets } from '../../src/nutrition';
import recipes from '../../src/data/recipes.json';
import { useLoc } from '../../src/recipeText';

const TILES = [
  { title: 't_diet', sub: 't_diet_sub', icon: 'leaf-outline', fg: C.green, bg: C.greenSoft, href: '/dietolog' },
  { title: 't_psy', sub: 't_psy_sub', icon: 'heart-outline', fg: C.purple, bg: C.purpleSoft, href: '/psixolog' },
  { title: 't_coach', sub: 't_coach_sub', icon: 'barbell-outline', fg: C.orange, bg: C.orangeSoft, href: '/(tabs)/trainer' },
  { title: 't_recipes', sub: 't_recipes_sub', icon: 'restaurant-outline', fg: '#A06B00', bg: C.sandSoft, href: '/(tabs)/recipes' },
];

export default function Home() {
  const { state } = useApp();
  const t = useT();
  const L = useLoc();
  const [q, setQ] = useState('');
  const h = new Date().getHours();
  const greet = t(h < 12 ? 'hello_morning' : h < 18 ? 'hello_day' : 'hello_evening');
  const tg = targets(state.profile);
  const today = recipes[new Date().getDate() % recipes.length];

  const ask = () => {
    const text = q.trim();
    // nonce har safar yangi bo'ladi, shuning uchun bir xil savol qayta yuborilsa ham AI ekrani uni qabul qiladi
    router.push(text ? { pathname: '/(tabs)/ai', params: { q: text, n: String(Date.now()) } } : '/(tabs)/ai');
    setQ('');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled">
        <View style={s.top}>
          <View style={{ flex: 1 }}>
            <Text style={s.hello}>{greet}</Text>
            <Text style={s.brand}>Vitara</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={t('profile_title')} onPress={() => router.push('/profile')} style={s.avatar}>
            <Ionicons name="person-outline" size={22} color={C.green} />
          </Pressable>
        </View>

        <Pressable accessibilityRole="button" onPress={() => router.push('/dietolog')} style={s.goal}>
          <Ionicons name="flag-outline" size={18} color={C.green} />
          <Text style={s.goalText}>{t('today_goal', { kcal: tg.kcal, protein: tg.protein })}</Text>
        </Pressable>

        <View style={s.ai}>
          <View style={s.aiLabelRow}>
            <Ionicons name="sparkles" size={14} color="#E3F5E9" />
            <Text style={s.aiLabel}>{t('ai_label')}</Text>
          </View>
          <Text style={s.aiTitle}>{t('ai_title')}</Text>
          <View style={s.askRow}>
            <TextInput value={q} onChangeText={setQ} onSubmitEditing={ask} returnKeyType="send" maxLength={1000}
              placeholder={t('ask_placeholder')} placeholderTextColor="#E3F5E9" style={s.askInput} accessibilityLabel={t('ai_label')} />
            <Pressable accessibilityRole="button" accessibilityLabel={t('send')} onPress={ask} style={s.askBtn}>
              <Ionicons name="arrow-forward" size={20} color={C.text} />
            </Pressable>
          </View>
        </View>

        <Text style={s.h2}>{t('directions')}</Text>
        <View style={s.grid}>
          {TILES.map((x) => (
            <Pressable key={x.title} accessibilityRole="button" onPress={() => router.push(x.href)} style={s.tile}>
              <View style={[s.tileIcon, { backgroundColor: x.bg }]}><Ionicons name={x.icon} size={22} color={x.fg} /></View>
              <Text style={s.tileTitle}>{t(x.title)}</Text>
              <Text style={s.tileSub}>{t(x.sub)}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable accessibilityRole="button" onPress={() => router.push('/recipe/' + today.id)} style={s.today}>
          <RecipeImage recipe={today} style={s.todayPic} thumb />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={s.todayLabel}>{t('today_recipe')}</Text>
            <Text style={s.todayName}>{L(today).name}</Text>
            <Text style={s.tileSub}>{today.kcal} {t('kcal')} · {today.minutes} {t('min')}</Text>
          </View>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  wrap: { padding: 20, gap: 18 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hello: { fontSize: 13, color: C.muted },
  brand: { fontSize: 28, fontWeight: '800', color: C.text },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#DDEBE1', alignItems: 'center', justifyContent: 'center' },
  goal: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: C.greenSoft, borderRadius: 14, padding: 12, marginTop: -6 },
  goalText: { flex: 1, color: C.text, fontWeight: '600', fontSize: 13 },
  ai: { backgroundColor: C.green, borderRadius: R.l, padding: 20, gap: 12 },
  aiLabelRow: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  aiLabel: { color: '#E3F5E9', fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  aiTitle: { color: '#fff', fontSize: 19, fontWeight: '700', lineHeight: 25 },
  askRow: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 16, padding: 6, paddingLeft: 14 },
  askInput: { flex: 1, color: '#fff', fontSize: 15, minHeight: 44 },
  askBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.sand, alignItems: 'center', justifyContent: 'center' },
  h2: { fontSize: 18, fontWeight: '700', color: C.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { width: '47%', flexGrow: 1, backgroundColor: C.card, borderRadius: 20, padding: 16, gap: 10 },
  tileIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tileTitle: { fontSize: 15, fontWeight: '700', color: C.text },
  tileSub: { fontSize: 12, color: C.muted },
  today: { backgroundColor: C.card, borderRadius: 20, padding: 12, flexDirection: 'row', gap: 14, alignItems: 'center' },
  todayPic: { width: 88, height: 88, borderRadius: 14 },
  todayLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1, color: C.green },
  todayName: { fontSize: 15, fontWeight: '700', color: C.text },
});
