import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Btn } from '@/components/ui/Btn';
import { useHomeDashboard } from '@/hooks/useHomeDashboard';

function saudacao(): string {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

function tempoRelativo(dataHora: string): string {
  const diff = Date.now() - new Date(dataHora).getTime();
  const min = Math.floor(diff / 60_000);
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h}h`;
  return new Date(dataHora).toLocaleDateString('pt-BR');
}

function fmtKg(kg: number): string {
  return kg.toFixed(1).replace('.', ',');
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, resumoHoje, resumoMes, ultimaColeta, loading, error } = useHomeDashboard();

  const primeiroNome = user?.nome?.split(' ')[0] ?? '—';

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Início" sub="Coleta Premiada" />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body}>
        <Text style={s.greeting}>
          Olá, {primeiroNome}. {saudacao()}.
        </Text>

        {error ? (
          <Card variant="soft" style={s.errorCard}>
            <Text style={s.errorText}>{error}</Text>
          </Card>
        ) : null}

        <View style={s.grid2x2}>
          <Card variant="soft" style={s.gridCell}>
            <Text style={s.cardLabel}>kg coletados hoje</Text>
            <Text style={s.cardValue}>
              {loading ? '—' : fmtKg(resumoHoje?.total_kg ?? 0)}
            </Text>
          </Card>
          <Card variant="soft" style={s.gridCell}>
            <Text style={s.cardLabel}>coletas realizadas</Text>
            <Text style={s.cardValue}>
              {loading ? '—' : String(resumoHoje?.total_coletas ?? 0)}
            </Text>
          </Card>
          <Card variant="soft" style={[s.gridCell, { width: '100%' }]}>
            <Text style={s.cardLabel}>este mês</Text>
            <Text style={s.cardValue}>
              {loading || resumoMes == null ? '—' : `${fmtKg(resumoMes.total_kg)} kg`}
            </Text>
          </Card>
        </View>

        {ultimaColeta != null && (
          <Card style={{ padding: 16 }}>
            <Text style={s.sectionLabel}>Última coleta</Text>
            <Text style={s.lastAddress}>{ultimaColeta.imovel.endereco}</Text>
            <Text style={s.lastMeta}>
              {ultimaColeta.peso_kg.replace('.', ',')} kg · {tempoRelativo(ultimaColeta.data_hora)}
            </Text>
          </Card>
        )}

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
  errorCard: { padding: 12 },
  errorText: { color: colors.warn, textAlign: 'center', fontSize: 13 },
  grid2x2: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gridCell: { width: '47.5%' },
  cardLabel: { fontSize: 12, color: colors.ink3, fontWeight: '600', marginBottom: 4 },
  cardValue: { fontWeight: '700', fontSize: 26, lineHeight: 28, color: colors.ink },
  sectionLabel: { fontSize: 12, fontWeight: '700', color: colors.ink3, marginBottom: 6 },
  lastAddress: { fontWeight: '700', fontSize: 16, color: colors.ink },
  lastMeta: { fontSize: 13, color: colors.ink3, marginTop: 2 },
});
