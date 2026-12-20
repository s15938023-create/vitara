import { useState } from 'react';
import { Pressable, Text, View, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { C, R, sectionColor } from './theme';
import { useT } from './i18n';

export function Header({ title, right }) {
  const t = useT();
  return (
    <View style={s.header}>
      <Pressable accessibilityRole="button" accessibilityLabel={t('back')}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/home'))} style={s.back}>
        <Ionicons name="chevron-back" size={22} color={C.text} />
      </Pressable>
      <Text style={s.title} numberOfLines={1}>{title}</Text>
      {right}
    </View>
  );
}

export function Card({ style, children }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function PrimaryButton({ label, icon, onPress, style, disabled }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [s.primary, (pressed || disabled) && { opacity: disabled ? 0.5 : 0.85 }, style]}>
      {icon ? <Ionicons name={icon} size={20} color="#fff" /> : null}
      <Text style={s.primaryText}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress, icon }) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: !!active }} onPress={onPress}
      style={[s.chip, active ? { backgroundColor: C.text, borderColor: C.text } : null]}>
      {icon ? <Ionicons name={icon} size={14} color={active ? '#fff' : C.text} /> : null}
      <Text style={[s.chipText, active ? { color: '#fff' } : null]}>{label}</Text>
    </Pressable>
  );
}

export function Segmented({ items, value, onChange }) {
  return (
    <View style={s.seg}>
      {items.map((it) => (
        <Pressable key={it.value} accessibilityRole="tab" accessibilityState={{ selected: value === it.value }}
          onPress={() => onChange(it.value)} style={[s.segBtn, value === it.value && { backgroundColor: '#fff' }]}>
          <Text style={s.segText} numberOfLines={1}>{it.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// Retsept surati: internet bo'lmasa yoki surat yuklanmasa, bo'lim rangidagi ikonka ko'rinadi.
// thumb: ro'yxat va kichik kartalar uchun 240 px surat (to'liq 800 px emas) — internet trafigini ~10 baravar kamaytiradi.
export function RecipeImage({ recipe, style, iconSize = 28, thumb = false }) {
  const [failed, setFailed] = useState(false);
  const col = sectionColor[recipe.section] || sectionColor.Ovqatlar;
  const icon = recipe.section === 'Ichimliklar' ? 'cafe-outline' : recipe.section === 'Salatlar' ? 'leaf-outline' : 'restaurant-outline';
  if (!recipe.image || failed) {
    return (
      <View style={[style, { backgroundColor: col.bg, alignItems: 'center', justifyContent: 'center' }]}>
        <Ionicons name={icon} size={iconSize} color={col.fg} />
      </View>
    );
  }
  return (
    <Image source={{ uri: thumb ? recipe.image.replace('w=800', 'w=240') : recipe.image }} onError={() => setFailed(true)} accessibilityLabel={recipe.name}
      style={[style, { backgroundColor: col.bg }]} resizeMode="cover" />
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  back: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 22, fontWeight: '800', color: C.text },
  card: { backgroundColor: C.card, borderRadius: R.l, padding: 16 },
  primary: { minHeight: 56, borderRadius: R.m, backgroundColor: C.green, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '700', textAlign: 'center' },
  chip: { height: 38, paddingHorizontal: 14, borderRadius: 19, borderWidth: 1, borderColor: '#D5E2D9', backgroundColor: C.card, flexDirection: 'row', gap: 6, alignItems: 'center' },
  chipText: { fontSize: 13, fontWeight: '600', color: C.text },
  seg: { flexDirection: 'row', backgroundColor: '#E6EEE8', borderRadius: 14, padding: 4 },
  segBtn: { flex: 1, minHeight: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  segText: { fontWeight: '700', fontSize: 13, color: C.text },
});
