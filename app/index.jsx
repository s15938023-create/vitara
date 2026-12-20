import { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, Redirect } from 'expo-router';
import { C } from '../src/theme';
import { useApp } from '../src/store';
import { useT, LANGS } from '../src/i18n';
import { PrimaryButton } from '../src/ui';
import ProfileForm from '../src/ProfileForm';

export default function Onboarding() {
  const { state, update } = useApp();
  const t = useT();
  const [step, setStep] = useState(state.lang ? 1 : 0);

  if (state.onboarded) return <Redirect href="/(tabs)/home" />;

  if (step === 0) {
    return (
      <SafeAreaView style={s.root}>
        <View style={[s.body, { justifyContent: 'center' }]}>
          <View style={s.badge}><Ionicons name="leaf" size={18} color={C.green} /><Text style={s.badgeText}>Vitara</Text></View>
          <Text style={s.h1}>Tilni tanlang · Выберите язык · Choose language</Text>
          {LANGS.map((l) => (
            <Pressable key={l.id} accessibilityRole="button" style={s.lang}
              onPress={() => { update(() => ({ lang: l.id })); setStep(1); }}>
              <Text style={s.langText}>{l.label}</Text>
              <Ionicons name="chevron-forward" size={18} color={C.muted} />
            </Pressable>
          ))}
        </View>
      </SafeAreaView>
    );
  }

  if (step === 1) {
    return (
      <SafeAreaView style={s.root} edges={['bottom']}>
        <View style={s.hero}>
          <View style={[s.badge, { position: 'absolute', top: 56, left: 20 }]}><Ionicons name="leaf" size={18} color={C.green} /><Text style={s.badgeText}>Vitara</Text></View>
          <Ionicons name="nutrition" size={120} color={C.green} style={{ opacity: 0.25 }} />
        </View>
        <View style={s.body}>
          <Text style={s.h1}>{t('ob_title')}</Text>
          <Text style={s.p}>{t('ob_text')}</Text>
          <View style={{ flex: 1 }} />
          <PrimaryButton label={t('next')} onPress={() => setStep(2)} />
          <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/profile', params: { restore: '1' } })} style={s.link}>
            <Text style={s.linkText}>{t('ob_restore')}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.root}>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Text style={s.h1}>{t('ob_profile_title')}</Text>
        <Text style={s.p}>{t('ob_profile_text')}</Text>
        <ProfileForm saveLabel={t('start')} onSave={(profile) => {
          update(() => ({ profile, onboarded: true }));
          router.replace('/(tabs)/home');
        }} />
        <Pressable onPress={() => router.push('/privacy')} accessibilityRole="link">
          <Text style={[s.p, { fontSize: 12, textDecorationLine: 'underline' }]}>{t('ob_privacy_note')}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  hero: { height: 300, backgroundColor: '#DDEBE1', borderBottomLeftRadius: 36, borderBottomRightRadius: 36, alignItems: 'center', justifyContent: 'center' },
  badge: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, alignSelf: 'flex-start' },
  badgeText: { fontWeight: '800', color: C.green, fontSize: 14 },
  body: { flex: 1, padding: 24, gap: 16 },
  h1: { fontSize: 28, fontWeight: '800', color: C.text, lineHeight: 34 },
  p: { fontSize: 15, lineHeight: 22, color: C.muted },
  lang: { minHeight: 60, borderRadius: 18, backgroundColor: '#fff', paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  langText: { fontSize: 17, fontWeight: '700', color: C.text },
  link: { height: 48, alignItems: 'center', justifyContent: 'center' },
  linkText: { color: C.green, fontWeight: '600' },
});
