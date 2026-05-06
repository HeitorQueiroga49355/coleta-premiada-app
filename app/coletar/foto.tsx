import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Steps } from '@/components/ui/Steps';
import { Btn } from '@/components/ui/Btn';

export default function FotoScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Tirar foto" sub="3 de 4 (opcional)" back />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body}>
        <Steps total={4} current={3} />

        <Text style={s.sectionTitle}>Foto do material (não é obrigatório)</Text>
        <Text style={s.subtitle}>A foto ajuda se houver dúvida sobre a coleta.</Text>

        {/* Preview da foto */}
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <View style={s.photoPlaceholder}>
            <Text style={s.placeholderText}>foto capturada</Text>
          </View>
          <View style={s.photoMeta}>
            <Text style={s.photoMetaText}>07h28 · GPS registrado</Text>
            <Text style={s.refreshIcon}>↻</Text>
          </View>
        </Card>

        <View style={s.btnRow}>
          <Btn variant="ghost" style={{ flex: 1 }}>
            📷  trocar
          </Btn>
          <Btn variant="ghost" style={{ flex: 1 }}>
            +  outra foto
          </Btn>
        </View>

        <View style={s.field}>
          <Text style={s.fieldLabel}>Observação (opcional)</Text>
          <View style={[s.input, { minHeight: 60 }]}>
            <Text style={s.placeholder}>ex.: material misturado, sacolas molhadas...</Text>
          </View>
        </View>

        <Btn variant="primary" onPress={() => router.push('/coletar/confirmar')}>
          Continuar →
        </Btn>
        <Btn variant="ghost" onPress={() => router.push('/coletar/confirmar')}>
          pular esta etapa
        </Btn>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 14, paddingBottom: 24 },
  sectionTitle: { fontWeight: '700', fontSize: 17, color: colors.ink },
  subtitle: { fontSize: 13, color: colors.ink3 },
  photoPlaceholder: {
    height: 180,
    backgroundColor: colors.hair2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.hair,
    borderRadius: 2,
    margin: 1,
  },
  placeholderText: { fontSize: 11, color: colors.ink3, letterSpacing: 0.6, textTransform: 'uppercase' },
  photoMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
  },
  photoMetaText: { fontSize: 13, color: colors.ink3 },
  refreshIcon: { fontSize: 18, color: colors.ink3 },
  btnRow: { flexDirection: 'row', gap: 8 },
  field: { gap: 4 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: colors.ink2 },
  input: {
    borderWidth: 1.8,
    borderColor: colors.ink,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 14,
    backgroundColor: colors.paper,
    justifyContent: 'flex-start',
  },
  placeholder: { fontSize: 15, color: colors.inkSoft },
});
