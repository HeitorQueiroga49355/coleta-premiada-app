import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { Card } from '@/components/ui/Card';
import { Btn } from '@/components/ui/Btn';

export default function SucessoScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[s.screen, { paddingTop: insets.top, paddingBottom: insets.bottom + 16 }]}>
      <View style={s.body}>
        <View style={s.checkCircle}>
          <Text style={s.checkMark}>✓</Text>
        </View>

        <Text style={s.title}>Coleta salva!</Text>
        <Text style={s.subtitle}>
          Os dados ficam guardados no celular até ter sinal.
        </Text>

        <Card style={{ width: '100%' }}>
          <View style={s.rowBetween}>
            <Text style={s.rowLabel}>Imóvel</Text>
            <Text style={s.rowValue}>nº 168</Text>
          </View>
          <View style={s.divider} />
          <View style={s.rowBetween}>
            <Text style={s.rowLabel}>Plástico</Text>
            <Text style={s.rowValue}>3,2 kg · +4,8 pontos</Text>
          </View>
        </Card>

        <Btn
          variant="primary"
          style={{ width: '100%' }}
          onPress={() => router.replace('/rota')}
        >
          ▶  próximo imóvel
        </Btn>
        <Btn
          variant="ghost"
          style={{ width: '100%' }}
          onPress={() => router.replace('/(tabs)')}
        >
          voltar para a rota
        </Btn>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    gap: 16,
  },
  checkCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: colors.ink,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: { fontWeight: '700', fontSize: 56, color: '#0e1f14' },
  title: { fontWeight: '700', fontSize: 24, color: colors.ink, textAlign: 'center' },
  subtitle: { fontSize: 13, color: colors.ink3, textAlign: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowLabel: { fontSize: 13, fontWeight: '700', color: colors.ink3 },
  rowValue: { fontWeight: '700', fontSize: 15, color: colors.ink },
  divider: { height: 1, backgroundColor: colors.hair, marginVertical: 10 },
});
