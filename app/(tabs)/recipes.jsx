import { useMemo, useState } from 'react';
import { View, Text, TextInput, FlatList, Pressable, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { C } from '../../src/theme';
import { Chip, RecipeImage } from '../../src/ui';
import { useApp } from '../../src/store';
import { useT } from '../../src/i18n';
import recipes from '../../src/data/recipes.json';
import { useLoc } from '../../src/recipeText';

const SECTIONS = ['all', 'Ovqatlar', 'Salatlar', 'Ichimliklar'];

export default function Recipes() {
  const { state } = useApp();
  const t = useT();
  const L = useLoc();
  const [q, setQ] = useState('');
  const [sec, setSec] = useState('all');
  const [onlyFav, setOnlyFav] = useState(false);
  const [onlyVeg, setOnlyVeg] = useState(false);
  const fav = state.favorites;

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return recipes.filter((r) =>
      (sec === 'all' || r.section === sec) &&
      (!onlyFav || fav.includes(r.id)) &&
      (!onlyVeg || r.veg) &&
      (!needle || [r.name, r.ru?.name, ...r.ingredients, ...(r.ru?.ingredients || [])].join(' ').toLowerCase().includes(needle))
    );
  }, [q, sec, onlyFav, onlyVeg, fav]);

  const note = t('recipes_lang_note');

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <View style={s.head}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={[s.h1, { flex: 1 }]}>{t('recipes_title')}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={t('shopping_list')} onPress={() => router.push('/shopping')} style={s.iconBtn}>
            <Ionicons name="cart-outline" size={22} color={C.text} />
            {state.shopping.some((x) => !x.done) ? <View style={s.dot} /> : null}
          </Pressable>
        </View>
        <View style={s.search}>
          <Ionicons name="search" size={18} color={C.muted} />
          <TextInput value={q} onChangeText={setQ} placeholder={t('search_ph')} placeholderTextColor="#5F6F66"
            style={{ flex: 1, fontSize: 15, color: C.text }} accessibilityLabel={t('search_ph')} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {SECTIONS.map((x) => <Chip key={x} label={x === 'all' ? t('all') : t('sec_' + x)} active={sec === x} onPress={() => setSec(x)} />)}
          <Chip icon="heart" label={t('favorites')} active={onlyFav} onPress={() => setOnlyFav((v) => !v)} />
          <Chip icon="leaf" label={t('vegetarian')} active={onlyVeg} onPress={() => setOnlyVeg((v) => !v)} />
        </ScrollView>
        {note ? <Text style={s.note}>{note}</Text> : null}
      </View>
      <FlatList
        data={list}
        keyExtractor={(r) => String(r.id)}
        contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 10 }}
        initialNumToRender={12}
        windowSize={7}
        ListEmptyComponent={<Text style={s.empty}>{t('nothing_found')}</Text>}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" onPress={() => router.push('/recipe/' + item.id)} style={s.row}>
            <RecipeImage recipe={item} style={s.pic} iconSize={24} thumb />
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={s.name} numberOfLines={2}>{L(item).name}</Text>
              <Text style={s.meta}>{item.kcal} {t('kcal')} · {item.protein} {t('g')} {t('protein')} · {item.minutes} {t('min')}</Text>
            </View>
            {fav.includes(item.id) ? <Ionicons name="heart" size={18} color="#D9485F" /> : <Ionicons name="chevron-forward" size={18} color="#A9B8AE" />}
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  head: { padding: 20, paddingBottom: 12, gap: 12 },
  h1: { fontSize: 26, fontWeight: '800', color: C.text },
  iconBtn: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 10, right: 10, width: 9, height: 9, borderRadius: 5, backgroundColor: '#D9485F' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.card, borderRadius: 16, paddingHorizontal: 14, height: 50 },
  note: { fontSize: 12, color: C.muted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: 18, padding: 10 },
  pic: { width: 60, height: 60, borderRadius: 14 },
  name: { fontSize: 15, fontWeight: '700', color: C.text },
  meta: { fontSize: 12, color: C.muted },
  empty: { textAlign: 'center', color: C.muted, marginTop: 40 },
});
