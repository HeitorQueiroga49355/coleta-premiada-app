import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Btn } from '@/components/ui/Btn';

export default function RotaScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Hoje" sub="ROTA R-12 · VILA NOVA" />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body}>
        <Text style={s.greeting}>Olá Marcos, bom dia.</Text>

        <Card style={{ padding: 16 }}>
          <View style={s.rowBetween}>
            <View style={s.rowBase}>
              <Text style={s.progressNum}>14</Text>
              <Text style={s.progressSub}> de 48</Text>
            </View>
            <Text style={s.tinyMuted}>imóveis</Text>
          </View>
          <View style={s.progressBar}>
            <View style={[s.progressFill, { width: '29%' }]} />
          </View>
          <View style={[s.rowBetween, { marginTop: 6 }]}>
            <Text style={s.tinyMuted}>previsto encerrar 11:40</Text>
            <Text style={s.tinyMuted}>~2h restantes</Text>
          </View>
        </Card>

        <View style={s.grid2x2}>
          <Card variant="soft" style={s.gridCell}>
            <Text style={s.cardLabel}>kg coletados</Text>
            <Text style={s.cardValue}>87,4</Text>
          </Card>
          <Card variant="soft" style={s.gridCell}>
            <Text style={s.cardLabel}>pontos</Text>
            <Text style={s.cardValue}>102</Text>
          </Card>
          <Card variant="soft" style={s.gridCell}>
            <Text style={s.cardLabel}>recusas</Text>
            <Text style={s.cardValue}>2</Text>
          </Card>
          <Card variant="soft" style={s.gridCell}>
            <Text style={s.cardLabel}>fora da fila</Text>
            <Text style={s.cardValue}>25</Text>
          </Card>
        </View>

        <Btn variant="primary" onPress={() => router.push('/rota')}>
          ▶  Próximo imóvel
        </Btn>

        <TouchableOpacity onPress={() => router.push('/rota')}>
          <Card style={{ padding: 10 }}>
            <View style={s.rowBetween}>
              <View>
                <Text style={s.tinyMuted}>Próximo</Text>
                <Text style={s.nextAddress}>R. das Flores, 168</Text>
                <Text style={s.tinyMuted}>insc. 12.345.678 · 80m daqui</Text>
              </View>
              <Text style={s.arrow}>›</Text>
            </View>
          </Card>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 12, paddingBottom: 24 },
  greeting: { fontSize: 15, color: colors.ink },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowBase: { flexDirection: 'row', alignItems: 'baseline' },
  progressNum: { fontWeight: '700', fontSize: 44, lineHeight: 44, color: colors.ink },
  progressSub: { fontSize: 14, color: colors.ink3, fontWeight: '400' },
  tinyMuted: { fontSize: 12, color: colors.ink3, fontWeight: '500' },
  progressBar: {
    height: 8,
    backgroundColor: colors.hair2,
    borderRadius: 4,
    marginTop: 10,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: colors.accent },
  grid2x2: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gridCell: { width: '47.5%' },
  cardLabel: { fontSize: 12, color: colors.ink3, fontWeight: '600', marginBottom: 4 },
  cardValue: { fontWeight: '700', fontSize: 26, lineHeight: 28, color: colors.ink },
  nextAddress: { fontWeight: '700', fontSize: 15, color: colors.ink },
  arrow: { fontWeight: '700', fontSize: 24, color: colors.ink3 },
});
