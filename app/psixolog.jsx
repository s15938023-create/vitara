import { useEffect, useRef, useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet, Animated, AccessibilityInfo, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { C } from '../src/theme';
import { Header, PrimaryButton } from '../src/ui';
import { useApp } from '../src/store';
import { useT } from '../src/i18n';
import { SESSIONS, HELPLINES } from '../src/content';
import { dayKey, daysAgo } from '../src/date';

const MOOD_ICONS = ['sad-outline', 'remove-circle-outline', 'ellipse-outline', 'happy-outline', 'sunny-outline'];
const DAY_NAMES = { uz: ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'], ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'], en: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] };

export default function Psixolog() {
  const { state, update } = useApp();
  const t = useT();
  const lang = state.lang || 'uz';
  const [on, setOn] = useState(false);
  const [phase, setPhase] = useState('');
  const scale = useRef(new Animated.Value(0.4)).current;
  const timer = useRef(null);

  useEffect(() => () => clearInterval(timer.current), []);

  const todayKey = dayKey();
  const pickMood = (v) => update((s) => ({ mood: { ...s.mood, [todayKey]: v } }));
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = daysAgo(6 - i);
    return { day: DAY_NAMES[lang][d.getDay()], v: state.mood[dayKey(d)] || 0 };
  });

  async function toggle() {
    if (on) { clearInterval(timer.current); setOn(false); setPhase(''); scale.setValue(0.4); return; }
    const reduce = await AccessibilityInfo.isReduceMotionEnabled().catch(() => false);
    setOn(true);
    let inhale = true;
    const tick = () => {
      setPhase(inhale ? 'inhale' : 'exhale');
      if (reduce) scale.setValue(inhale ? 1 : 0.4);
      else Animated.timing(scale, { toValue: inhale ? 1 : 0.4, duration: 3800, useNativeDriver: true }).start();
      inhale = !inhale;
    };
    tick();
    timer.current = setInterval(tick, 4000);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 40 }}>
        <Header title={t('psy_title')} />
        <View style={s.card}>
          <Text style={s.h3}>{t('mood_q')}</Text>
          <View style={s.moods}>
            {MOOD_ICONS.map((icon, i) => {
              const v = i + 1, active = state.mood[todayKey] === v;
              return (
                <Pressable key={v} accessibilityRole="button" accessibilityLabel={t('mood' + v)} accessibilityState={{ selected: active }}
                  onPress={() => pickMood(v)} style={[s.mood, active && { backgroundColor: C.green }]}>
                  <Ionicons name={icon} size={26} color={active ? '#fff' : '#8A82A8'} />
                </Pressable>
              );
            })}
          </View>
          <View style={s.chart}>
            {week.map((d, i) => (
              <View key={i} style={{ alignItems: 'center', gap: 6 }}>
                <View style={{ width: 22, height: Math.max(d.v * 16, 6), borderRadius: 7, backgroundColor: d.v >= 4 ? C.green : d.v >= 3 ? '#8CC9A3' : d.v ? C.sand : C.line }} />
                <Text style={s.meta}>{d.day}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={s.breath}>
          <View style={s.circleWrap}><Animated.View style={[s.circle, { transform: [{ scale }] }]} /></View>
          <View style={{ flex: 1, gap: 8 }}>
            <Text style={s.kicker}>{t('breath_title')}</Text>
            <Text style={s.breathT} accessibilityLiveRegion="polite">{on ? t(phase) : t('breath_idle')}</Text>
            <Pressable accessibilityRole="button" onPress={toggle} style={s.breathBtn}>
              <Text style={{ fontWeight: '700', color: C.text }}>{on ? t('stop') : t('start')}</Text>
            </Pressable>
          </View>
        </View>

        <Text style={s.h2}>{t('for_you')}</Text>
        {SESSIONS.map((x) => (
          <Pressable key={x.id} accessibilityRole="button" onPress={() => router.push('/session/' + x.id)} style={s.row}>
            <View style={s.play}><Ionicons name="play" size={18} color={C.purple} /></View>
            <View style={{ flex: 1 }}><Text style={s.h3}>{t(x.title)}</Text><Text style={s.meta}>{t(x.meta)}</Text></View>
            <Ionicons name="chevron-forward" size={18} color="#A9B8AE" />
          </Pressable>
        ))}

        <View style={s.crisis}>
          <Text style={s.crisisT}>{t('crisis_title')}</Text>
          {HELPLINES.map((h) => (
            <Pressable key={h.num} accessibilityRole="button" accessibilityLabel={`${h.num}, ${t(h.key)}`}
              onPress={() => Linking.openURL('tel:' + h.num).catch(() => {})} style={s.line}>
              <Ionicons name="call" size={18} color="#B42318" />
              <Text style={s.num}>{h.num}</Text>
              <Text style={s.lineT}>{t(h.key)}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={s.note}>{t('psy_note')}</Text>
        <PrimaryButton label={t('talk_ai_psy')} icon="heart" style={{ backgroundColor: C.text }}
          onPress={() => router.push({ pathname: '/(tabs)/ai', params: { q: t('ask_ai_psy'), mode: 'psy', n: String(Date.now()) } })} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 16, gap: 14 },
  h2: { fontSize: 17, fontWeight: '700', color: C.text },
  h3: { fontSize: 15, fontWeight: '700', color: C.text },
  meta: { fontSize: 11, color: C.muted },
  moods: { flexDirection: 'row', justifyContent: 'space-between' },
  mood: { width: 54, height: 54, borderRadius: 18, backgroundColor: '#F1EEF8', alignItems: 'center', justifyContent: 'center' },
  chart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 104 },
  breath: { backgroundColor: C.green, borderRadius: 24, padding: 18, flexDirection: 'row', gap: 16, alignItems: 'center' },
  circleWrap: { width: 84, height: 84, borderRadius: 42, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  circle: { width: 72, height: 72, borderRadius: 36, backgroundColor: 'rgba(255,255,255,0.85)' },
  kicker: { color: '#E3F5E9', fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  breathT: { color: '#fff', fontSize: 16, fontWeight: '700' },
  breathBtn: { alignSelf: 'flex-start', height: 44, paddingHorizontal: 18, borderRadius: 14, backgroundColor: '#fff', justifyContent: 'center' },
  row: { backgroundColor: '#fff', borderRadius: 18, padding: 12, flexDirection: 'row', gap: 12, alignItems: 'center' },
  play: { width: 40, height: 40, borderRadius: 12, backgroundColor: C.purpleSoft, alignItems: 'center', justifyContent: 'center' },
  crisis: { backgroundColor: '#FDECEA', borderRadius: 20, padding: 14, gap: 4 },
  crisisT: { fontSize: 14, fontWeight: '800', color: '#7A1F14', marginBottom: 4 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  num: { fontSize: 17, fontWeight: '800', color: '#B42318', width: 52 },
  lineT: { flex: 1, fontSize: 13, color: '#5A1A12' },
  note: { fontSize: 12, lineHeight: 18, color: C.muted },
});
