import { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { C } from '../../src/theme';
import { Chip } from '../../src/ui';
import { askAI, MODES, MAX_LEN, LimitError } from '../../src/ai';
import { useApp } from '../../src/store';
import { useT } from '../../src/i18n';
import { targets } from '../../src/nutrition';

export default function AI() {
  const params = useLocalSearchParams();
  const { state, update } = useApp();
  const t = useT();
  const [mode, setMode] = useState(params.mode && MODES.includes(params.mode) ? params.mode : 'all');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const listRef = useRef(null);
  const busyRef = useRef(false);
  const msgs = state.chat;

  // Bir xil savol qayta kelsa ham ishlashi uchun "n" (nonce) ga qaraymiz.
  useEffect(() => {
    if (params.mode && MODES.includes(params.mode)) setMode(params.mode);
    if (params.q) send(String(params.q), params.mode && MODES.includes(params.mode) ? params.mode : mode);
  }, [params.n]);

  async function send(raw, forcedMode) {
    const q = (raw ?? text).trim();
    if (!q || busyRef.current) return;
    if (q.length > MAX_LEN) { setNotice(t('too_long')); return; }
    setNotice(null);
    const history = [...msgs.filter((m) => !m.error), { role: 'user', content: q }];
    update((s) => ({ chat: [...s.chat, { role: 'user', content: q }].slice(-60) }));
    setText('');
    busyRef.current = true;
    setBusy(true);
    try {
      const tg = targets(state.profile);
      const reply = await askAI({
        messages: history.map(({ role, content }) => ({ role, content })),
        mode: forcedMode || mode,
        lang: state.lang || 'uz',
        profile: state.profile ? { ...state.profile, kcal: tg.kcal } : null,
        deviceId: state.deviceId,
      });
      update((s) => ({ chat: [...s.chat, { role: 'assistant', content: reply }].slice(-60) }));
    } catch (e) {
      const content = e instanceof LimitError ? t('ai_limit') : t('ai_err', { msg: e.message });
      update((s) => ({ chat: [...s.chat, { role: 'assistant', content, error: true }].slice(-60) }));
    } finally {
      busyRef.current = false;
      setBusy(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
    }
  }

  const data = [{ role: 'assistant', content: t('hello_ai'), hello: true }, ...msgs];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.head}>
          <View style={s.logo}><Ionicons name="sparkles" size={22} color="#fff" /></View>
          <View style={{ flex: 1 }}>
            <Text style={s.h1}>{t('ai_title2')}</Text>
            <Text style={s.sub}>{t('ai_sub')}</Text>
          </View>
          {msgs.length ? (
            <Pressable accessibilityRole="button" accessibilityLabel={t('clear_chat')} onPress={() => update(() => ({ chat: [] }))} style={s.clear}>
              <Ionicons name="trash-outline" size={20} color={C.muted} />
            </Pressable>
          ) : null}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={s.modes}>
          {MODES.map((m) => <Chip key={m} label={t('mode_' + m)} active={mode === m} onPress={() => setMode(m)} />)}
        </ScrollView>
        <FlatList
          ref={listRef}
          data={data}
          keyExtractor={(_, i) => String(i)}
          contentContainerStyle={{ padding: 20, gap: 10 }}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
          renderItem={({ item }) => (
            <View style={[s.bubble, item.role === 'user' ? s.me : s.bot, item.error && { backgroundColor: '#FDEBDD' }]}>
              <Text selectable style={[s.msg, item.role === 'user' && { color: '#fff' }]}>{item.content}</Text>
            </View>
          )}
          ListFooterComponent={
            <View style={{ gap: 8 }}>
              {busy ? <ActivityIndicator color={C.green} style={{ alignSelf: 'flex-start', marginLeft: 8 }} /> : null}
              {!msgs.length ? (
                <View style={s.suggest}>
                  {['sug1', 'sug2', 'sug3'].map((k) => (
                    <Pressable key={k} accessibilityRole="button" onPress={() => send(t(k))} style={s.sug}><Text style={s.sugT}>{t(k)}</Text></Pressable>
                  ))}
                </View>
              ) : null}
            </View>
          }
        />
        {notice ? <Text style={s.notice}>{notice}</Text> : null}
        <View style={s.inputRow}>
          <TextInput value={text} onChangeText={setText} onSubmitEditing={() => send()} returnKeyType="send" maxLength={MAX_LEN}
            placeholder={t('msg_ph')} placeholderTextColor="#5F6F66" style={s.input} accessibilityLabel={t('msg_ph')} />
          <Pressable accessibilityRole="button" accessibilityLabel={t('send')} onPress={() => send()} disabled={busy} style={[s.send, busy && { opacity: 0.5 }]}>
            <Ionicons name="arrow-up" size={20} color="#fff" />
          </Pressable>
        </View>
        <Text style={s.note}>{t('ai_disclaimer')}</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', gap: 12, alignItems: 'center', paddingHorizontal: 20, paddingTop: 12 },
  logo: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  clear: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  h1: { fontSize: 18, fontWeight: '800', color: C.text },
  sub: { fontSize: 12, color: C.green, fontWeight: '600' },
  modes: { gap: 8, paddingHorizontal: 20, paddingTop: 14 },
  bubble: { maxWidth: '85%', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12 },
  me: { alignSelf: 'flex-end', backgroundColor: C.green, borderBottomRightRadius: 6 },
  bot: { alignSelf: 'flex-start', backgroundColor: '#fff', borderBottomLeftRadius: 6 },
  msg: { fontSize: 15, lineHeight: 22, color: C.text },
  suggest: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sug: { borderWidth: 1, borderStyle: 'dashed', borderColor: '#A9C4B2', borderRadius: 12, paddingHorizontal: 12, minHeight: 40, justifyContent: 'center' },
  sugT: { fontSize: 13, color: C.text },
  notice: { color: '#B42318', paddingHorizontal: 20, paddingBottom: 6, fontSize: 13 },
  inputRow: { flexDirection: 'row', gap: 8, alignItems: 'center', marginHorizontal: 16, backgroundColor: '#fff', borderRadius: 22, borderWidth: 1, borderColor: '#D5E2D9', padding: 6, paddingLeft: 16 },
  input: { flex: 1, fontSize: 15, color: C.text, minHeight: 44 },
  send: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  note: { textAlign: 'center', fontSize: 11, color: C.muted, paddingVertical: 8 },
});
