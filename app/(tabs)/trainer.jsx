import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { C } from '../../src/theme';
import { PrimaryButton, Segmented } from '../../src/ui';
import { useApp } from '../../src/store';
import { useT } from '../../src/i18n';
import { LEVELS, planFor } from '../../src/content';
import { dayKey } from '../../src/date';

export default function Trainer() {
  const { state, update } = useApp();
  const t = useT();
  const lang = state.lang || 'uz';
  const tr = state.trainer;
  const today = dayKey();
  // Belgilar har kuni yangilanadi
  const done = tr.day === today ? tr.done : {};
  const plan = planFor(tr.level);
  const count = plan.items.filter((e) => done[e.id]).length;

  const setLevel = (lv) => update((s) => ({ trainer: { ...s.trainer, level: +lv, done: {}, day: today } }));
  const toggle = (id) => update((s) => ({ trainer: { ...s.trainer, day: today, done: { ...done, [id]: !done[id] } } }));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }}>
        <Text style={s.h1}>{t('coach_title')}</Text>
        <Segmented value={String(tr.level)} onChange={setLevel} items={LEVELS.map((l, i) => ({ value: String(i), label: t(l.key) }))} />
        <View style={s.card}>
          <View style={s.pic}><Ionicons name="barbell" size={48} color={C.orange} style={{ opacity: 0.5 }} /></View>
          <View style={{ padding: 16, gap: 4 }}>
            <Text style={s.kicker}>{t('today_workout')}</Text>
            <Text style={s.title}>{t(plan.plan)}</Text>
            <Text style={s.meta}>{t('plan_meta', { min: plan.min, n: plan.items.length, kcal: plan.kcal })} · {plan.sets}×</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={s.h2}>{t('exercises')}</Text>
          <Text style={s.meta}>{t('done_count', { n: count, total: plan.items.length })}</Text>
        </View>
        {plan.items.map((e) => {
          const on = !!done[e.id];
          return (
            <Pressable key={e.id} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={e.name[lang]}
              onPress={() => toggle(e.id)} style={s.row}>
              <View style={[s.box, on && { backgroundColor: C.green, borderColor: C.green }]}>
                {on ? <Ionicons name="checkmark" size={16} color="#fff" /> : null}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.ex}>{e.name[lang]}</Text>
                <Text style={s.how} numberOfLines={2}>{e.how[lang]}</Text>
              </View>
              <Text style={s.meta}>{plan.sets} × {e.amount}{e.sec ? 's' : ''}</Text>
            </Pressable>
          );
        })}
        <Text style={s.safety}>{t('coach_safety')}</Text>
        <PrimaryButton label={count === plan.items.length ? t('workout_done') : t('start_workout')} icon="play"
          onPress={() => router.push('/workout')} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  h1: { fontSize: 26, fontWeight: '800', color: C.text },
  h2: { fontSize: 17, fontWeight: '700', color: C.text },
  card: { backgroundColor: '#fff', borderRadius: 22, overflow: 'hidden' },
  pic: { height: 120, backgroundColor: C.orangeSoft, alignItems: 'center', justifyContent: 'center' },
  kicker: { fontSize: 11, fontWeight: '700', letterSpacing: 1, color: C.green },
  title: { fontSize: 18, fontWeight: '800', color: C.text },
  meta: { fontSize: 13, color: C.muted, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 16, padding: 12 },
  box: { width: 28, height: 28, borderRadius: 9, borderWidth: 2, borderColor: '#C5D6CB', alignItems: 'center', justifyContent: 'center' },
  ex: { fontSize: 14, fontWeight: '700', color: C.text },
  how: { fontSize: 12, color: C.muted, marginTop: 2 },
  safety: { fontSize: 12, color: C.muted, lineHeight: 18 },
});
