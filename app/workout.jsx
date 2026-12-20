import { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import { C } from '../src/theme';
import { Header, PrimaryButton } from '../src/ui';
import { useApp } from '../src/store';
import { useT } from '../src/i18n';
import { planFor } from '../src/content';
import { dayKey } from '../src/date';

// Mashq pleyeri: tayyorlanish (5 s) → mashq → dam → keyingi set yoki mashq.
// Takrorli mashqlarda foydalanuvchi "Tayyor" bosadi, vaqtli mashqlarda taymer o'zi o'tadi.
export default function Workout() {
  useKeepAwake();
  const { state, update } = useApp();
  const t = useT();
  const lang = state.lang || 'uz';
  const plan = useMemo(() => planFor(state.trainer.level), [state.trainer.level]);

  const queue = useMemo(() => {
    const q = [{ kind: 'ready', sec: 5 }];
    plan.items.forEach((e, ei) => {
      for (let s = 1; s <= plan.sets; s++) {
        q.push({ kind: 'work', ex: e, set: s, sec: e.sec ? e.amount : null });
        const last = ei === plan.items.length - 1 && s === plan.sets;
        if (!last) q.push({ kind: 'rest', sec: plan.rest, nextEx: s === plan.sets ? plan.items[ei + 1] : e });
      }
    });
    return q;
  }, [plan]);

  const [i, setI] = useState(0);
  const [left, setLeft] = useState(queue[0].sec);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const tick = useRef(null);
  const cur = queue[i];

  const go = (n) => {
    if (n >= queue.length) { finish(); return; }
    setI(n);
    setLeft(queue[n].sec);
  };

  const finish = () => {
    clearInterval(tick.current);
    setFinished(true);
    const today = dayKey();
    update((s) => ({
      trainer: {
        ...s.trainer, day: today,
        done: Object.fromEntries(plan.items.map((e) => [e.id, true])),
        history: { ...s.trainer.history, [today]: (s.trainer.history?.[today] || 0) + 1 },
      },
    }));
  };

  useEffect(() => {
    clearInterval(tick.current);
    if (finished || paused || cur.sec == null) return;
    tick.current = setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(tick.current);
  }, [i, paused, finished]);

  // Vaqt tugaganda keyingi bosqichga o'tish (holat yangilovchisi ichida emas, alohida effektda).
  useEffect(() => {
    if (!finished && cur.sec != null && left === 0) go(i + 1);
  }, [left]);

  if (finished) {
    const n = plan.items.length;
    return (
      <SafeAreaView style={[s.root, { justifyContent: 'center', padding: 24, gap: 16 }]}>
        <Ionicons name="trophy" size={72} color={C.sand} style={{ alignSelf: 'center' }} />
        <Text style={[s.big, { textAlign: 'center' }]}>{t('well_done')}</Text>
        <Text style={[s.sub, { textAlign: 'center' }]}>{t('workout_summary', { n })}</Text>
        <PrimaryButton label={t('done')} onPress={() => router.back()} />
      </SafeAreaView>
    );
  }

  const stepsTotal = queue.length;
  const progress = Math.round((i / stepsTotal) * 100);
  let title, detail, bg = C.green;
  if (cur.kind === 'ready') { title = t('get_ready'); detail = plan.items[0].name[lang]; bg = C.sand; }
  else if (cur.kind === 'rest') { title = t('rest'); detail = '→ ' + cur.nextEx.name[lang]; bg = '#7CC4E8'; }
  else { title = cur.ex.name[lang]; detail = cur.ex.how[lang]; }

  return (
    <SafeAreaView style={s.root}>
      <View style={{ padding: 20, flex: 1, gap: 16 }}>
        <Header title={t(plan.plan)} />
        <View style={s.bar}><View style={[s.fill, { width: progress + '%' }]} /></View>
        <View style={[s.stage, { backgroundColor: bg }]}>
          <Text style={s.stageTitle} accessibilityLiveRegion="polite">{title}</Text>
          {cur.kind === 'work' ? <Text style={s.set}>{t('set_of', { s: cur.set, total: plan.sets })}</Text> : null}
          <Text style={s.count} accessibilityLiveRegion="polite">
            {cur.sec != null ? left : cur.ex.amount}
          </Text>
          <Text style={s.unit}>{cur.sec != null ? t('seconds') : t('reps')}</Text>
        </View>
        <Text style={s.sub}>{detail}</Text>
        <View style={{ flex: 1 }} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable accessibilityRole="button" accessibilityLabel={t('skip')} onPress={() => go(i + 1)} style={s.ghost}>
            <Ionicons name="play-skip-forward" size={22} color={C.text} />
          </Pressable>
          {cur.sec == null ? (
            <PrimaryButton style={{ flex: 1 }} label={t('done')} icon="checkmark" onPress={() => go(i + 1)} />
          ) : (
            <PrimaryButton style={{ flex: 1 }} label={paused ? t('resume') : t('pause')} icon={paused ? 'play' : 'pause'} onPress={() => setPaused((p) => !p)} />
          )}
          <Pressable accessibilityRole="button" accessibilityLabel={t('finish')} onPress={finish} style={s.ghost}>
            <Ionicons name="flag" size={22} color={C.text} />
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  bar: { height: 8, borderRadius: 4, backgroundColor: C.line },
  fill: { height: 8, borderRadius: 4, backgroundColor: C.green },
  stage: { borderRadius: 28, padding: 24, alignItems: 'center', gap: 6 },
  stageTitle: { color: '#fff', fontSize: 22, fontWeight: '800', textAlign: 'center' },
  set: { color: '#fff', opacity: 0.9, fontWeight: '600' },
  count: { color: '#fff', fontSize: 96, fontWeight: '800', fontVariant: ['tabular-nums'] },
  unit: { color: '#fff', fontSize: 16, fontWeight: '600', opacity: 0.9 },
  sub: { fontSize: 15, lineHeight: 22, color: C.muted },
  big: { fontSize: 28, fontWeight: '800', color: C.text },
  ghost: { width: 56, height: 56, borderRadius: 18, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
});
