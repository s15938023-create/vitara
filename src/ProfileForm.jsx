import { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { C } from './theme';
import { useT } from './i18n';
import { Segmented, PrimaryButton } from './ui';
import { validateProfile, ADULT_AGE, isUnderweight } from './nutrition';

const ACTS = ['low', 'light', 'medium', 'high'];

export default function ProfileForm({ initial, onSave, saveLabel }) {
  const t = useT();
  const [p, setP] = useState({ sex: 'm', age: '', height: '', weight: '', activity: 'light', goal: 'keep', ...(initial || {}) });
  const [err, setErr] = useState(null);
  const set = (k) => (v) => setP((x) => ({ ...x, [k]: v }));
  const num = (k) => (v) => set(k)(v.replace(/[^0-9.,]/g, '').replace(',', '.'));

  const submit = () => {
    const out = { ...p, age: Math.round(+p.age), height: Math.round(+p.height), weight: Math.round(+p.weight * 10) / 10 };
    if (out.age < ADULT_AGE) out.goal = 'keep';
    else if (isUnderweight(out) && out.goal === 'lose') out.goal = 'keep';
    const e = validateProfile(out);
    setErr(e);
    if (!e) onSave(out);
  };

  const Field = ({ k, label }) => (
    <View style={{ flex: 1, gap: 6 }}>
      <Text style={s.label} nativeID={'lbl-' + k}>{label}</Text>
      <TextInput accessibilityLabelledBy={'lbl-' + k} accessibilityLabel={label} value={String(p[k] ?? '')} onChangeText={num(k)}
        keyboardType="decimal-pad" maxLength={5} style={s.input} />
    </View>
  );

  const minor = +p.age > 0 && +p.age < ADULT_AGE;
  const under = !minor && isUnderweight({ weight: +p.weight, height: +p.height });
  const goalItems = [
    ...(under ? [] : [{ value: 'lose', label: t('goal_lose') }]),
    { value: 'keep', label: t('goal_keep') },
    { value: 'gain', label: t('goal_gain') },
  ];
  const goalValue = under && p.goal === 'lose' ? 'keep' : p.goal;

  return (
    <View style={{ gap: 16 }}>
      <View style={{ gap: 6 }}>
        <Text style={s.label}>{t('sex')}</Text>
        <Segmented value={p.sex} onChange={set('sex')} items={[{ value: 'm', label: t('male') }, { value: 'f', label: t('female') }]} />
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {Field({ k: 'age', label: t('age') })}
        {Field({ k: 'height', label: t('height_cm') })}
        {Field({ k: 'weight', label: t('weight_kg') })}
      </View>
      <View style={{ gap: 6 }}>
        <Text style={s.label}>{t('activity')}</Text>
        <View style={{ gap: 8 }}>
          {ACTS.map((a) => (
            <Text key={a} onPress={() => set('activity')(a)} accessibilityRole="radio" accessibilityState={{ checked: p.activity === a }}
              style={[s.option, p.activity === a && s.optionOn]}>{t('act_' + a)}</Text>
          ))}
        </View>
      </View>
      <View style={{ gap: 6 }}>
        <Text style={s.label}>{t('goal')}</Text>
        {minor ? (
          <Text style={s.minor}>{t('minor_note')}</Text>
        ) : (
          <>
            <Segmented value={goalValue} onChange={set('goal')} items={goalItems} />
            {under ? <Text style={s.minor}>{t('underweight_note')}</Text> : null}
          </>
        )}
      </View>
      {err ? <Text style={s.err} accessibilityLiveRegion="polite">{t(err)}</Text> : null}
      <PrimaryButton label={saveLabel || t('save')} onPress={submit} />
    </View>
  );
}

const s = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '700', color: C.muted },
  input: { height: 52, borderRadius: 14, backgroundColor: '#fff', paddingHorizontal: 14, fontSize: 17, color: C.text, borderWidth: 1, borderColor: '#D5E2D9' },
  option: { minHeight: 48, borderRadius: 14, backgroundColor: '#fff', paddingHorizontal: 14, paddingVertical: 14, fontSize: 15, color: C.text, borderWidth: 1, borderColor: '#D5E2D9', overflow: 'hidden' },
  optionOn: { borderColor: C.green, backgroundColor: C.greenSoft, fontWeight: '700' },
  err: { color: '#B42318', fontWeight: '600' },
  minor: { fontSize: 14, lineHeight: 20, color: C.text, backgroundColor: C.sandSoft, borderRadius: 14, padding: 12, overflow: 'hidden' },
});
