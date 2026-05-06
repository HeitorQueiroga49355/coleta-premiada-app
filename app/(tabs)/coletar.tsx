import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';

export default function ColetarScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Identificar imóvel" />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body}>
        <Text style={s.question}>Como deseja identificar?</Text>

        <TouchableOpacity style={s.methodBtn} onPress={() => router.push('/coletar/identificar')}>
          <Text style={s.methodIcon}>⌧</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.methodTitle}>Ler QR Code</Text>
            <Text style={s.methodSub}>adesivo na fachada</Text>
          </View>
          <Text style={s.arrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[s.methodBtn, s.methodBtnPrimary]}
          onPress={() => router.push('/coletar/identificar')}
        >
          <Text style={[s.methodIcon, { color: '#0e1f14' }]}>#</Text>
          <View style={{ flex: 1 }}>
            <Text style={[s.methodTitle, { color: '#0e1f14' }]}>Digitar número do imóvel</Text>
            <Text style={[s.methodSub, { opacity: 0.7 }]}>número do carnê do IPTU</Text>
          </View>
          <Text style={[s.arrow, { color: '#0e1f14' }]}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.methodBtn} onPress={() => router.push('/coletar/identificar')}>
          <Text style={s.methodIcon}>⌕</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.methodTitle}>Buscar pelo endereço</Text>
            <Text style={s.methodSub}>rua e número</Text>
          </View>
          <Text style={s.arrow}>›</Text>
        </TouchableOpacity>

        <View style={s.divider} />

        <Text style={s.sectionTitle}>Da rota</Text>

        <TouchableOpacity onPress={() => router.push('/coletar/identificar')}>
          <Card style={{ padding: 10 }}>
            <View style={s.rowBetween}>
              <View>
                <Text style={s.nextAddress}>Rua das Flores, 168</Text>
                <Text style={s.nextSub}>o próximo da rota · 80m</Text>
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
  body: { padding: 16, gap: 10, paddingBottom: 24 },
  question: { fontSize: 15, color: colors.ink },
  methodBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.paper,
    minHeight: 52,
  },
  methodBtnPrimary: { backgroundColor: colors.accent },
  methodIcon: { fontSize: 22, color: colors.ink },
  methodTitle: { fontWeight: '700', fontSize: 17, color: colors.ink },
  methodSub: { fontSize: 13, color: colors.ink3, fontWeight: '400', marginTop: 2 },
  arrow: { fontSize: 20, color: colors.ink3 },
  divider: { height: 1, backgroundColor: colors.hair, marginVertical: 4 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: colors.ink2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nextAddress: { fontWeight: '700', fontSize: 16, color: colors.ink },
  nextSub: { fontSize: 13, color: colors.ink3, marginTop: 2 },
});
