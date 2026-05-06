import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { SectionHeader } from '@/components/ui/SectionHeader';

const MATERIAL_COLORS: Record<string, string> = {
  plastico: '#cfd9e4',
  papel: '#e9e3d0',
  vidro: '#cfe1d7',
  metal: '#d8d6d0',
  organico: '#d9d0bd',
};

const morning = [
  { mat: 'plastico', n: 'R. das Flores, 168', m: 'plástico · 3,2 kg', t: '07:28' },
  { mat: 'papel',    n: 'R. das Flores, 156', m: 'papel · 5,8 kg',    t: '07:18' },
  { mat: 'vidro',    n: 'R. das Flores, 142', m: 'vidro · 2,1 kg',    t: '07:12' },
  { mat: 'organico', n: 'R. das Flores, 136', m: 'orgânico · 1,4 kg', t: '07:05' },
];

const early = [
  { mat: 'papel', n: 'R. dos Lírios, 88', m: 'papel · 4,5 kg', t: '06:52' },
  { mat: 'metal', n: 'R. dos Lírios, 92', m: 'metal · 0,8 kg', t: '06:44' },
];

export default function HistoricoScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar
        title="Histórico"
        sub="terça · 23 abr"
        right={<Text style={s.searchIcon}>⌕</Text>}
      />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chipRow}>
          <View style={s.chipRowInner}>
            <Chip variant="on">hoje · 14</Chip>
            <Chip>ontem · 41</Chip>
            <Chip>semana</Chip>
            <Chip>mês</Chip>
          </View>
        </ScrollView>

        <View style={s.row}>
          <Card style={[s.kpiCard, { flex: 1 }]}>
            <Text style={s.cardLabel}>total</Text>
            <Text style={s.cardValue}>87,4<Text style={s.unit}> kg</Text></Text>
          </Card>
          <Card style={[s.kpiCard, { flex: 1 }]}>
            <Text style={s.cardLabel}>pontos</Text>
            <Text style={s.cardValue}>102</Text>
          </Card>
        </View>

        <SectionHeader>07:00 — 08:00</SectionHeader>
        <Card style={{ padding: 0 }}>
          {morning.map((it, i) => (
            <TouchableOpacity
              key={i}
              style={[s.listItem, i < morning.length - 1 && s.listItemBorder]}
              onPress={() => router.push('/historico/detalhe')}
            >
              <View style={[s.swatch, { backgroundColor: MATERIAL_COLORS[it.mat] }]} />
              <View style={{ flex: 1 }}>
                <Text style={s.listTitle}>{it.n}</Text>
                <Text style={s.listMeta}>{it.m}</Text>
              </View>
              <Text style={s.listTime}>{it.t}</Text>
            </TouchableOpacity>
          ))}
        </Card>

        <SectionHeader>06:30 — 07:00</SectionHeader>
        <Card style={{ padding: 0 }}>
          {early.map((it, i) => (
            <TouchableOpacity
              key={i}
              style={[s.listItem, i < early.length - 1 && s.listItemBorder]}
              onPress={() => router.push('/historico/detalhe')}
            >
              <View style={[s.swatch, { backgroundColor: MATERIAL_COLORS[it.mat] }]} />
              <View style={{ flex: 1 }}>
                <Text style={s.listTitle}>{it.n}</Text>
                <Text style={s.listMeta}>{it.m}</Text>
              </View>
              <Text style={s.listTime}>{it.t}</Text>
            </TouchableOpacity>
          ))}
        </Card>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 12, paddingBottom: 24 },
  searchIcon: { fontSize: 20, color: colors.ink3 },
  chipRow: { marginHorizontal: -16 },
  chipRowInner: { flexDirection: 'row', gap: 6, paddingHorizontal: 16, paddingVertical: 2 },
  row: { flexDirection: 'row', gap: 8 },
  kpiCard: { padding: 12 },
  cardLabel: { fontSize: 12, color: colors.ink3, fontWeight: '600', marginBottom: 4 },
  cardValue: { fontWeight: '700', fontSize: 26, lineHeight: 28, color: colors.ink },
  unit: { fontSize: 13, color: colors.ink3, fontWeight: '500' },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
  },
  listItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.hair2,
    borderStyle: 'dashed',
  },
  swatch: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.ink,
  },
  listTitle: { fontWeight: '700', fontSize: 16, color: colors.ink },
  listMeta: { fontSize: 13, color: colors.ink3, fontWeight: '500', marginTop: 2 },
  listTime: { fontSize: 12, color: colors.ink3 },
});
