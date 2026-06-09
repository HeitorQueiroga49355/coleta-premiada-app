import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Btn } from '@/components/ui/Btn';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Início" sub="Coleta Premiada" />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body}>
        <Text style={s.greeting}>Olá, Marcos. Bom dia.</Text>

        <View style={s.grid2x2}>
          <Card variant="soft" style={s.gridCell}>
            <Text style={s.cardLabel}>kg coletados hoje</Text>
            <Text style={s.cardValue}>87,4</Text>
          </Card>
          <Card variant="soft" style={s.gridCell}>
            <Text style={s.cardLabel}>coletas realizadas</Text>
            <Text style={s.cardValue}>14</Text>
          </Card>
          <Card variant="soft" style={[s.gridCell, { width: '100%' }]}>
            <Text style={s.cardLabel}>este mês</Text>
            <Text style={s.cardValue}>312 kg</Text>
          </Card>
        </View>

        <Card style={{ padding: 16 }}>
          <Text style={s.sectionLabel}>Última coleta</Text>
          <Text style={s.lastAddress}>Rua das Flores, 168</Text>
          <Text style={s.lastMeta}>5,8 kg · há 24 min</Text>
        </Card>

        <Btn variant="default" onPress={() => router.push('/mapas')}>
          ⬇ Mapas baixados
        </Btn>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 12, paddingBottom: 24 },
  greeting: { fontSize: 15, color: colors.ink },
  grid2x2: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gridCell: { width: '47.5%' },
  cardLabel: { fontSize: 12, color: colors.ink3, fontWeight: '600', marginBottom: 4 },
  cardValue: { fontWeight: '700', fontSize: 26, lineHeight: 28, color: colors.ink },
  sectionLabel: { fontSize: 12, fontWeight: '700', color: colors.ink3, marginBottom: 6 },
  lastAddress: { fontWeight: '700', fontSize: 16, color: colors.ink },
  lastMeta: { fontSize: 13, color: colors.ink3, marginTop: 2 },
});
