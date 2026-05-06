import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Steps } from '@/components/ui/Steps';
import { Btn } from '@/components/ui/Btn';

export default function ConfirmarScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Confirmar coleta" sub="4 de 4 · conferir antes de salvar" back />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body}>
        <Steps total={4} current={4} />

        <Card>
          <Text style={s.cardSectionLabel}>Imóvel</Text>
          <Text style={s.address}>Rua das Flores, 168</Text>
          <Text style={s.muted}>Morador: José S.</Text>
        </Card>

        <Card>
          <Text style={s.cardSectionLabel}>Material e peso</Text>
          <View style={[s.rowBetween, { marginTop: 4 }]}>
            <View style={s.row}>
              <View style={[s.swatch, { backgroundColor: '#cfd9e4' }]} />
              <Text style={s.materialName}>Plástico</Text>
            </View>
            <Text style={s.weightValue}>3,2 kg</Text>
          </View>
          <View style={s.divider} />
          <View style={s.rowBetween}>
            <Text style={s.muted}>Pontuação</Text>
            <Text style={s.muted}>1,5 ponto por kg</Text>
          </View>
          <View style={[s.rowBetween, { marginTop: 4 }]}>
            <Text style={s.boldLabel}>Pontos</Text>
            <Text style={s.pointsValue}>+ 4,8 pontos</Text>
          </View>
        </Card>

        <Card variant="soft">
          <View style={s.rowBetween}>
            <Text style={s.muted}>Foto</Text>
            <Text style={s.muted}>✓ anexada</Text>
          </View>
          <View style={[s.rowBetween, { marginTop: 8 }]}>
            <Text style={s.muted}>Local (GPS)</Text>
            <Text style={s.muted}>✓ registrado</Text>
          </View>
          <View style={[s.rowBetween, { marginTop: 8 }]}>
            <Text style={s.muted}>Data e hora</Text>
            <Text style={s.muted}>23/04 · 07h28</Text>
          </View>
          <View style={[s.rowBetween, { marginTop: 8 }]}>
            <Text style={s.muted}>Agente</Text>
            <Text style={s.muted}>Marcos Silva</Text>
          </View>
        </Card>

        <Btn variant="primary" onPress={() => router.push('/coletar/sucesso')}>
          ✓  Salvar e ir para o próximo
        </Btn>
        <Btn variant="ghost" onPress={() => router.push('/coletar/sucesso')}>
          salvar e voltar para a rota
        </Btn>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 14, paddingBottom: 24 },
  cardSectionLabel: { fontSize: 12, fontWeight: '700', color: colors.ink3, marginBottom: 4 },
  address: { fontWeight: '700', fontSize: 17, color: colors.ink },
  muted: { fontSize: 13, color: colors.ink3, marginTop: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  swatch: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: colors.ink,
  },
  materialName: { fontWeight: '700', fontSize: 15, color: colors.ink },
  weightValue: { fontWeight: '700', fontSize: 17, color: colors.ink },
  divider: { height: 1, backgroundColor: colors.hair, marginVertical: 10 },
  boldLabel: { fontWeight: '700', fontSize: 15, color: colors.ink },
  pointsValue: { fontWeight: '700', fontSize: 18, color: colors.accentInk },
});
