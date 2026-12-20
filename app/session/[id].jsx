import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import { C } from '../../src/theme';
import { Header, PrimaryButton } from '../../src/ui';
import { useApp } from '../../src/store';
import { useT } from '../../src/i18n';
import { SESSIONS } from '../../src/content';

// Yo'naltirilgan seans: har bir qadamning matni va taymeri; vaqt tugasa keyingi qadamga o'tadi.
export default function Session() {
  useKeepAwake();
  const { id } = useLocalSearchParams();
  const { state } = useApp();
  const t = useT();
  const lang = state.lang || 'uz';
  const ses = SESSIONS.find((x) => x.id === id) || SESSIONS[0];
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(ses.steps[0].sec);
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    clearInterval(timer.current);
    if (paused || done) return;
    timer.current = setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(timer.current);
  }, [i, paused, done]);

  const next = () => {
    if (i + 1 >= ses.steps.length) { setDone(true); return; }
    setI(i + 1);
    setLeft(ses.steps[i + 1].sec);
  };
  useEffect(() => { if (left === 0 && !done) next(); }, [left]);

  const mm = String(Math.floor(left / 60)).padStart(1, '0') + ':' + String(left % 60).padStart(2, '0');

  return (
    <SafeAreaView style={s.root}>
      <View style={{ padding: 20, flex: 1, gap: 18 }}>
        <Header title={t(ses.title)} />
        {done ? (
          <View style={{ flex: 1, justifyContent: 'center', gap: 16 }}>
            <Ionicons name="leaf" size={64} color={C.green} style={{ alignSelf: 'center' }} />
            <Text style={[s.text, { textAlign: 'center' }]}>{t('session_done')}</Text>
            <PrimaryButton label={t('done')} onPress={() => router.back()} />
          </View>
        ) : (
          <>
            <Text style={s.step}>{t('step_of', { i: i + 1, n: ses.steps.length })}</Text>
            <View style={s.card}>
              <Text style={s.text} accessibilityLiveRegion="polite">{ses.steps[i][lang]}</Text>
            </View>
            <Text style={s.time}>{mm}</Text>
            <View style={{ flex: 1 }} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <PrimaryButton style={{ flex: 1, backgroundColor: C.text }} label={paused ? t('resume') : t('pause')} icon={paused ? 'play' : 'pause'} onPress={() => setPaused((p) => !p)} />
              <PrimaryButton style={{ flex: 1 }} label={t('next')} icon="play-skip-forward" onPress={next} />
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.purpleSoft },
  step: { fontSize: 13, fontWeight: '700', color: C.purple },
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 22 },
  text: { fontSize: 19, lineHeight: 28, color: C.text, fontWeight: '600' },
  time: { fontSize: 56, fontWeight: '800', color: C.purple, textAlign: 'center', fontVariant: ['tabular-nums'] },
});
