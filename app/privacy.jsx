import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from '../src/theme';
import { Header } from '../src/ui';
import { useApp } from '../src/store';
import { useT } from '../src/i18n';
import { PRIVACY, CONTACT } from '../src/privacy';

export default function Privacy() {
  const { state } = useApp();
  const t = useT();
  const items = PRIVACY[state.lang || 'uz'];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 40 }}>
        <Header title={t('privacy')} />
        {items.map(([h, p]) => (
          <View key={h} style={{ gap: 6 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: C.text }}>{h}</Text>
            <Text style={{ fontSize: 15, lineHeight: 22, color: C.muted }}>{p}</Text>
          </View>
        ))}
        <Text selectable style={{ fontSize: 14, color: C.text }}>✉ {CONTACT}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
