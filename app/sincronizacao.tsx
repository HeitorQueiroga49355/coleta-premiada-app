import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Btn } from '@/components/ui/Btn';
import { SectionHeader } from '@/components/ui/SectionHeader';

const pendentes = [
  { n: 'R. das Flores, 168', m: 'plástico 3,2 kg', t: '07:28', st: 'queue' },
  { n: 'R. das Flores, 156', m: 'papel 5,8 kg',    t: '07:18', st: 'queue' },
  { n: 'R. das Flores, 142', m: 'vidro 2,1 kg',    t: '07:12', st: 'queue' },
  { n: 'R. dos Lírios, 88',  m: 'papel 4,5 kg',    t: '06:52', st: 'err'   },
  { n: 'R. dos Lírios, 92',  m: 'metal 0,8 kg',    t: '06:44', st: 'queue' },
];

export default function SincronizacaoScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      {/* Banner offline */}
      <View style={s.banner}>
        <View style={s.dot} />
        <Text style={s.bannerText}>offline · 5 coletas aguardando envio</Text>
      </View>
      <AppBar title="Sincronização" sub="conexão indisponível" back />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body}>

        <Card>
          <View style={s.rowBetween}>
            <Text style={s.cardSectionLabel}>Aguardando envio</Text>
            <Text style={s.bigNum}>5</Text>
          </View>
          <View style={s.progressBar}>
            <View style={[s.progressFill, { width: '0%' }]} />
          </View>
          <Text style={s.muted}>O envio acontece quando voltar a internet.</Text>
        </Card>

        <SectionHeader>Pendentes</SectionHeader>
        <Card style={{ padding: 0 }}>
          {pendentes.map((it, i) => (
            <View
              key={i}
              style={[s.listItem, i < pendentes.length - 1 && s.listItemBorder]}
            >
              <View style={[
                s.num,
                it.st === 'err' ? s.numErr : s.numNext,
              ]}>
                <Text style={[s.numText, it.st === 'err' && s.numTextErr]}>
                  {it.st === 'err' ? '!' : '↑'}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.listTitle}>{it.n}</Text>
                <Text style={s.listMeta}>{it.m} · {it.t}</Text>
              </View>
              {it.st === 'err' && (
                <View style={s.errChip}>
                  <Text style={s.errChipText}>erro</Text>
                </View>
              )}
            </View>
          ))}
        </Card>

        <Btn variant="primary">↻  Tentar sincronizar agora</Btn>

        <Card variant="soft">
          <Text style={s.cardSectionLabel}>Salvo no celular</Text>
          <View style={[s.rowBetween, { marginTop: 4 }]}>
            <Text style={s.rowLabel}>Coletas guardadas</Text>
            <Text style={s.rowLabel}>247</Text>
          </View>
          <View style={[s.rowBetween, { marginTop: 6 }]}>
            <Text style={s.rowLabel}>Fotos pendentes</Text>
            <Text style={s.rowLabel}>3 · 4,2 MB</Text>
          </View>
          <View style={[s.rowBetween, { marginTop: 6 }]}>
            <Text style={s.rowLabel}>Último envio</Text>
            <Text style={s.rowLabel}>06h31</Text>
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.ink,
    backgroundColor: colors.warnSoft,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.warn },
  bannerText: { fontSize: 13, fontWeight: '600', color: colors.ink, flex: 1 },
  body: { padding: 16, gap: 12, paddingBottom: 24 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardSectionLabel: { fontSize: 12, fontWeight: '700', color: colors.ink3 },
  bigNum: { fontWeight: '700', fontSize: 24, color: colors.ink },
  progressBar: {
    height: 6,
    backgroundColor: colors.hair2,
    borderRadius: 3,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: colors.warn },
  muted: { fontSize: 13, color: colors.ink3, marginTop: 4 },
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  numNext: { borderColor: colors.ink, backgroundColor: colors.paper },
  numErr: { borderColor: colors.warn, backgroundColor: colors.paper },
  numText: { fontWeight: '700', fontSize: 13, color: colors.ink },
  numTextErr: { color: colors.warn },
  listTitle: { fontWeight: '700', fontSize: 16, color: colors.ink },
  listMeta: { fontSize: 13, color: colors.ink3, fontWeight: '500', marginTop: 2 },
  errChip: {
    backgroundColor: colors.warnSoft,
    borderWidth: 1.5,
    borderColor: colors.warn,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  errChipText: { fontSize: 11, fontWeight: '600', color: colors.warn },
  rowLabel: { fontSize: 13, color: colors.ink3 },
});
