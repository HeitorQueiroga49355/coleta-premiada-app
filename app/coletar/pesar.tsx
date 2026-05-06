import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Steps } from '@/components/ui/Steps';
import { Btn } from '@/components/ui/Btn';
import { SectionHeader } from '@/components/ui/SectionHeader';

const MATERIALS = [
  { k: 'papel',  n: 'Papel',    color: '#e9e3d0' },
  { k: 'plast',  n: 'Plástico', color: '#cfd9e4' },
  { k: 'vidro',  n: 'Vidro',    color: '#cfe1d7' },
  { k: 'metal',  n: 'Metal',    color: '#d8d6d0' },
  { k: 'organ',  n: 'Orgânico', color: '#d9d0bd' },
];

const KEYS = ['1','2','3','4','5','6','7','8','9',',','0','⌫'];

export default function PesarScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const activeMat = 'metal';

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Pesar material" sub="Rua das Flores, 168" back />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body}>
        <Steps total={4} current={2} />

        <SectionHeader>1. Que material é?</SectionHeader>
        <View style={s.chipRow}>
          {MATERIALS.map((m) => (
            <View
              key={m.k}
              style={[s.matChip, m.k === activeMat && s.matChipActive]}
            >
              <View style={[s.swatch, { backgroundColor: m.color }]} />
              <Text style={[s.matName, m.k === activeMat && s.matNameActive]}>
                {m.n}
              </Text>
            </View>
          ))}
        </View>

        <SectionHeader>2. Quanto pesa? (kg)</SectionHeader>
        <Card style={{ padding: 12 }}>
          <View style={s.readout}>
            <Text style={s.readoutNum}>2</Text>
            <Text style={[s.readoutNum, { color: colors.accentInk }]}>,4</Text>
            <Text style={s.readoutUnit}> kg</Text>
          </View>
        </Card>

        <View style={s.numpad}>
          {KEYS.map((k) => (
            <View
              key={k}
              style={[s.key, (k === ',' || k === '⌫') && s.keyFn]}
            >
              <Text style={[s.keyText, (k === ',' || k === '⌫') && s.keyFnText]}>
                {k}
              </Text>
            </View>
          ))}
        </View>

        <Card variant="soft" style={{ padding: 10 }}>
          <View style={s.rowBetween}>
            <Text style={s.pointsLabel}>Pontos a ganhar</Text>
            <Text style={s.pointsValue}>+ 4,8 pontos</Text>
          </View>
        </Card>

        <Btn variant="primary" onPress={() => router.push('/coletar/foto')}>
          Continuar →
        </Btn>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 12, paddingBottom: 24 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  matChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: 999,
    backgroundColor: colors.paper,
  },
  matChipActive: { backgroundColor: colors.accent },
  swatch: {
    width: 10,
    height: 10,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: colors.ink,
  },
  matName: { fontSize: 13, fontWeight: '600', color: colors.ink },
  matNameActive: { color: '#0e1f14' },
  readout: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center' },
  readoutNum: { fontWeight: '700', fontSize: 64, lineHeight: 72, color: colors.ink, letterSpacing: -2 },
  readoutUnit: { fontSize: 16, color: colors.ink3, fontWeight: '600', marginLeft: 4 },
  numpad: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  key: {
    width: '31%',
    borderWidth: 1.8,
    borderColor: colors.ink,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.paper,
    minHeight: 54,
  },
  keyFn: { backgroundColor: colors.paper2 },
  keyText: { fontWeight: '700', fontSize: 24, color: colors.ink },
  keyFnText: { fontSize: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pointsLabel: { fontSize: 13, color: colors.ink3 },
  pointsValue: { fontWeight: '700', fontSize: 18, color: colors.accentInk },
});
