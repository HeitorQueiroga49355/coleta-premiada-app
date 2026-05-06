import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Btn } from '@/components/ui/Btn';
import { Chip } from '@/components/ui/Chip';

export default function DetalheScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Detalhe da coleta" sub="#A8F2-0142" back />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body}>

        <Card variant="accent">
          <View style={s.rowBetween}>
            <View>
              <Text style={s.dateText}>23/04 · 07h28</Text>
              <Text style={s.address}>Rua das Flores, 168</Text>
              <Text style={s.muted}>imóvel nº 168</Text>
            </View>
            <Chip variant="on" dot>sincronizado</Chip>
          </View>
        </Card>

        <Card>
          <Text style={s.cardSectionLabel}>Material</Text>
          <View style={[s.row, { marginTop: 4, justifyContent: 'space-between' }]}>
            <View style={s.row}>
              <View style={[s.swatch, { backgroundColor: '#cfd9e4' }]} />
              <Text style={s.materialName}>Plástico · 3,2 kg</Text>
            </View>
            <Text style={s.points}>+4,8 pts</Text>
          </View>
        </Card>

        {/* Foto placeholder */}
        <View style={s.photoPlaceholder}>
          <Text style={s.placeholderText}>foto anexada</Text>
        </View>

        <Card variant="soft">
          <View style={s.rowBetween}>
            <Text style={s.rowLabel}>Agente</Text>
            <Text style={s.rowValue}>Marcos Silva</Text>
          </View>
          <View style={[s.rowBetween, { marginTop: 8 }]}>
            <Text style={s.rowLabel}>Local (GPS)</Text>
            <Text style={s.rowValue}>registrado</Text>
          </View>
          <View style={[s.rowBetween, { marginTop: 8 }]}>
            <Text style={s.rowLabel}>Pesagem</Text>
            <Text style={s.rowValue}>manual</Text>
          </View>
          <View style={[s.rowBetween, { marginTop: 8 }]}>
            <Text style={s.rowLabel}>Código</Text>
            <Text style={s.rowValue}>#a8f2-0142</Text>
          </View>
        </Card>

        <Btn variant="default" style={{ borderColor: colors.warn }}>
          ⚠  abrir contestação
        </Btn>
        <Btn variant="ghost">corrigir registro</Btn>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 14, paddingBottom: 24 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dateText: { fontSize: 13, fontWeight: '700', color: colors.ink3 },
  address: { fontWeight: '700', fontSize: 17, color: colors.ink, marginTop: 2 },
  muted: { fontSize: 13, color: colors.ink3, marginTop: 2 },
  cardSectionLabel: { fontSize: 12, fontWeight: '700', color: colors.ink3, marginBottom: 4 },
  swatch: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: colors.ink,
  },
  materialName: { fontWeight: '700', fontSize: 15, color: colors.ink },
  points: { fontWeight: '700', fontSize: 16, color: colors.accentInk },
  photoPlaceholder: {
    height: 140,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.hair,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.hair2,
  },
  placeholderText: { fontSize: 11, color: colors.ink3, letterSpacing: 0.6, textTransform: 'uppercase' },
  rowLabel: { fontSize: 13, color: colors.ink3 },
  rowValue: { fontSize: 13, color: colors.ink },
});
