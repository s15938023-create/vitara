import { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../src/theme';
import { Header } from '../src/ui';
import { useApp } from '../src/store';
import { useT } from '../src/i18n';

export default function Shopping() {
  const { state, update } = useApp();
  const t = useT();
  const [text, setText] = useState('');
  const items = state.shopping;

  const add = () => {
    const v = text.trim();
    if (!v) return;
    update((s) => ({ shopping: [...s.shopping, { id: String(Date.now()), text: v.slice(0, 120), done: false }] }));
    setText('');
  };
  const toggle = (id) => update((s) => ({ shopping: s.shopping.map((x) => (x.id === id ? { ...x, done: !x.done } : x)) }));
  const remove = (id) => update((s) => ({ shopping: s.shopping.filter((x) => x.id !== id) }));
  const clearDone = () => update((s) => ({ shopping: s.shopping.filter((x) => !x.done) }));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ padding: 20, paddingBottom: 0 }}>
        <Header title={t('shop_title')} right={items.some((x) => x.done) ? (
          <Pressable accessibilityRole="button" accessibilityLabel={t('shop_clear_done')} onPress={clearDone} style={s.icon}>
            <Ionicons name="checkmark-done" size={20} color={C.green} />
          </Pressable>
        ) : null} />
        <View style={s.addRow}>
          <TextInput value={text} onChangeText={setText} onSubmitEditing={add} returnKeyType="done" placeholder={t('shop_add_ph')}
            placeholderTextColor="#5F6F66" style={s.input} accessibilityLabel={t('shop_add_ph')} />
          <Pressable accessibilityRole="button" accessibilityLabel={t('save')} onPress={add} style={s.addBtn}>
            <Ionicons name="add" size={22} color="#fff" />
          </Pressable>
        </View>
      </View>
      <FlatList
        data={items}
        keyExtractor={(x) => x.id}
        contentContainerStyle={{ padding: 20, gap: 8 }}
        ListEmptyComponent={<Text style={s.empty}>{t('shop_empty')}</Text>}
        renderItem={({ item }) => (
          <View style={s.row}>
            <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: item.done }} accessibilityLabel={item.text}
              onPress={() => toggle(item.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1, minHeight: 44 }}>
              <View style={[s.box, item.done && { backgroundColor: C.green, borderColor: C.green }]}>
                {item.done ? <Ionicons name="checkmark" size={16} color="#fff" /> : null}
              </View>
              <Text style={[s.text, item.done && { textDecorationLine: 'line-through', color: C.muted }]}>{item.text}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="×" onPress={() => remove(item.id)} style={s.del}>
              <Ionicons name="close" size={18} color={C.muted} />
            </Pressable>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  icon: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  addRow: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, height: 50, borderRadius: 14, backgroundColor: '#fff', paddingHorizontal: 14, fontSize: 15, color: C.text },
  addBtn: { width: 50, height: 50, borderRadius: 14, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, paddingLeft: 12 },
  box: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: '#C5D6CB', alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, fontSize: 15, color: C.text },
  del: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', color: C.muted, marginTop: 40, lineHeight: 20 },
});
