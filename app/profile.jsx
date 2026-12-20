import { useState } from 'react';
import { ScrollView, View, Text, StyleSheet, Pressable, TextInput, Share, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { C } from '../src/theme';
import { Header, Card, PrimaryButton, Chip } from '../src/ui';
import { useApp } from '../src/store';
import { useT, LANGS } from '../src/i18n';
import { targets } from '../src/nutrition';
import ProfileForm from '../src/ProfileForm';

export default function Profile() {
  const params = useLocalSearchParams();
  const { state, update, exportData, importData, reset } = useApp();
  const t = useT();
  const [paste, setPaste] = useState('');
  const [msg, setMsg] = useState(null);
  const [showRestore, setShowRestore] = useState(params.restore === '1');
  const tg = targets(state.profile);

  const doExport = async () => {
    try { await Share.share({ message: exportData(), title: 'Vitara backup' }); } catch {}
  };
  const doImport = () => {
    try {
      importData(paste.trim());
      setMsg({ ok: true, text: t('backup_ok') });
      setPaste('');
      if (!state.onboarded) router.replace('/(tabs)/home');
    } catch {
      setMsg({ ok: false, text: t('backup_err') });
    }
  };
  const doReset = () => {
    Alert.alert(t('reset'), t('reset_confirm'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('yes_delete'), style: 'destructive', onPress: () => { reset(); router.replace('/'); } },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <Header title={t('profile_title')} />

        {state.onboarded ? (
          <>
            <Card style={{ gap: 6 }}>
              <Text style={s.h2}>{t('your_target', { kcal: tg.kcal })}</Text>
              <Text style={s.meta}>{t('protein')}: {tg.protein} {t('g')} · {t('water')}: {tg.water}</Text>
            </Card>
            <Text style={s.h2}>{t('edit_profile')}</Text>
            <ProfileForm initial={state.profile} onSave={(profile) => { update(() => ({ profile })); setMsg({ ok: true, text: '✓' }); }} />
          </>
        ) : null}

        <Text style={s.h2}>{t('language')}</Text>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {LANGS.map((l) => <Chip key={l.id} label={l.label} active={state.lang === l.id} onPress={() => update(() => ({ lang: l.id }))} />)}
        </View>

        <Text style={s.h2}>{t('backup_title')}</Text>
        <Text style={s.meta}>{t('backup_text')}</Text>
        {state.onboarded ? <PrimaryButton label={t('backup_export')} icon="share-outline" onPress={doExport} /> : null}
        <Pressable accessibilityRole="button" onPress={() => setShowRestore((v) => !v)} style={s.link}>
          <Ionicons name="download-outline" size={18} color={C.green} />
          <Text style={s.linkT}>{t('backup_import')}</Text>
        </Pressable>
        {showRestore ? (
          <View style={{ gap: 10 }}>
            <TextInput value={paste} onChangeText={setPaste} multiline placeholder={t('backup_paste_ph')} placeholderTextColor="#5F6F66"
              style={s.area} accessibilityLabel={t('backup_paste_ph')} />
            <PrimaryButton label={t('backup_import')} onPress={doImport} disabled={!paste.trim()} />
          </View>
        ) : null}
        {msg ? <Text style={{ color: msg.ok ? C.green : '#B42318', fontWeight: '600' }} accessibilityLiveRegion="polite">{msg.text}</Text> : null}

        <Pressable accessibilityRole="link" onPress={() => router.push('/privacy')} style={s.link}>
          <Ionicons name="shield-checkmark-outline" size={18} color={C.green} />
          <Text style={s.linkT}>{t('privacy')}</Text>
        </Pressable>
        {state.onboarded ? (
          <Pressable accessibilityRole="button" onPress={doReset} style={s.link}>
            <Ionicons name="trash-outline" size={18} color="#B42318" />
            <Text style={[s.linkT, { color: '#B42318' }]}>{t('reset')}</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  h2: { fontSize: 17, fontWeight: '700', color: C.text },
  meta: { fontSize: 13, color: C.muted, lineHeight: 19 },
  link: { flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 48 },
  linkT: { color: C.green, fontWeight: '700', fontSize: 15 },
  area: { minHeight: 120, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: '#D5E2D9', padding: 12, fontSize: 13, color: C.text, textAlignVertical: 'top' },
});
