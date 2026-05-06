import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Steps } from '@/components/ui/Steps';
import { Btn } from '@/components/ui/Btn';
import { Chip } from '@/components/ui/Chip';

export default function IdentificarScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Identificar imóvel" sub="1 de 4 · Conferir dados" back />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body}>
        <Steps total={4} current={1} />

        <View style={s.chipRow}>
          <Chip variant="on">Número</Chip>
          <Chip>QR Code</Chip>
          <Chip>Endereço</Chip>
        </View>

        <View style={s.field}>
          <Text style={s.fieldLabel}>Número do imóvel (do IPTU)</Text>
          <View style={s.input}>
            <Text style={s.inputValue}>12.345.678</Text>
          </View>
        </View>

        <Card variant="accent">
          <Text style={s.foundTitle}>Imóvel encontrado</Text>
          <Text style={s.address}>Rua das Flores, 168</Text>
          <Text style={s.neighborhood}>Bairro Vila Nova</Text>
          <View style={s.divider} />
          <View style={s.rowBetween}>
            <Text style={s.rowLabel}>Morador</Text>
            <Text style={s.rowValue}>José S.</Text>
          </View>
          <View style={s.rowBetween}>
            <Text style={s.rowLabel}>Pode participar</Text>
            <Text style={[s.rowValue, { color: colors.accentInk }]}>✓ Sim</Text>
          </View>
          <View style={s.rowBetween}>
            <Text style={s.rowLabel}>Última coleta</Text>
            <Text style={s.rowLabel}>14/04 · 4,1 kg</Text>
          </View>
        </Card>

        <Btn variant="primary" onPress={() => router.push('/coletar/pesar')}>
          Confirmar e pesar →
        </Btn>
        <Btn variant="ghost">Não é este imóvel</Btn>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 14, paddingBottom: 24 },
  chipRow: { flexDirection: 'row', gap: 6 },
  field: { gap: 4 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: colors.ink2 },
  input: {
    borderWidth: 1.8,
    borderColor: colors.ink,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 14,
    backgroundColor: colors.paper,
    minHeight: 50,
  },
  inputValue: { fontSize: 16, fontWeight: '700', color: colors.ink2, letterSpacing: 1 },
  foundTitle: { fontSize: 13, fontWeight: '700', color: colors.accentInk },
  address: { fontWeight: '700', fontSize: 17, color: colors.ink, marginTop: 4 },
  neighborhood: { fontSize: 13, color: colors.ink3, marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.hair, marginVertical: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  rowLabel: { fontSize: 13, color: colors.ink3 },
  rowValue: { fontSize: 13, fontWeight: '700', color: colors.ink },
});
