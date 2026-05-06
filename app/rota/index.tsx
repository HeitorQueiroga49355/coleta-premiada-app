import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Chip } from '@/components/ui/Chip';
import { SectionHeader } from '@/components/ui/SectionHeader';

const items = [
  { st: 'done', n: '142', body: 'fam. Silva · 3,2 kg',  m: '07:24' },
  { st: 'done', n: '156', body: 'fam. Souza · 5,8 kg',  m: '07:18' },
  { st: 'done', n: '164', body: '—',                     m: 'ausente' },
  { st: 'next', n: '168', body: 'agendado · 4 sacos',    m: 'agora' },
  { st: '',     n: '172', body: 'imóvel adimplente',     m: '—' },
  { st: '',     n: '180', body: '—',                     m: '—' },
  { st: 'skip', n: '188', body: 'fora do programa',      m: '—' },
];

export default function RotaListaScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar
        title="Rota R-12"
        sub="Vila Nova · 48 imóveis"
        back
        right={<Text style={s.searchIcon}>⌕</Text>}
      />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={s.chipRow}>
            <Chip variant="on">todos · 48</Chip>
            <Chip>pendentes · 34</Chip>
            <Chip>feitos · 14</Chip>
            <Chip>recusas · 2</Chip>
          </View>
        </ScrollView>

        <SectionHeader>Rua das Flores</SectionHeader>

        <View style={s.listCard}>
          {items.map((it, i) => (
            <TouchableOpacity
              key={i}
              style={[s.listItem, i < items.length - 1 && s.listItemBorder]}
              onPress={() => it.st === 'next' && router.push('/coletar/identificar')}
            >
              <View style={[
                s.num,
                it.st === 'done' && s.numDone,
                it.st === 'next' && s.numNext,
                it.st === 'skip' && s.numSkip,
              ]}>
                <Text style={[
                  s.numText,
                  it.st === 'done' && s.numTextDone,
                  it.st === 'skip' && s.numTextSkip,
                ]}>
                  {it.st === 'done' ? '✓' : it.st === 'next' ? '▶' : it.st === 'skip' ? '—' : String(i + 1)}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.listTitle}>Nº {it.n}</Text>
                <Text style={s.listMeta}>{it.body}</Text>
              </View>
              <Text style={s.listTime}>{it.m}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 12, paddingBottom: 24 },
  searchIcon: { fontSize: 20, color: colors.ink3 },
  chipRow: { flexDirection: 'row', gap: 6, paddingVertical: 2 },
  listCard: {
    borderWidth: 1.8,
    borderColor: colors.ink,
    borderRadius: 12,
    backgroundColor: colors.paper,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  listItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.hair2,
    borderStyle: 'dashed',
  },
  num: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.8,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numDone: { backgroundColor: colors.accent },
  numNext: { backgroundColor: colors.paper },
  numSkip: { borderStyle: 'dashed' },
  numText: { fontWeight: '700', fontSize: 13, color: colors.ink },
  numTextDone: { color: '#0e1f14' },
  numTextSkip: { color: colors.inkSoft },
  listTitle: { fontWeight: '700', fontSize: 16, color: colors.ink },
  listMeta: { fontSize: 13, color: colors.ink3, fontWeight: '500', marginTop: 2 },
  listTime: { fontSize: 12, color: colors.ink3 },
});
