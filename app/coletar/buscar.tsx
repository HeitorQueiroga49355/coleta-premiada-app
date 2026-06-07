import { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TextInput, TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Btn } from '@/components/ui/Btn';
import { Card } from '@/components/ui/Card';

const MOCK_RESULTS = [
  { id: '1', address: 'Rua das Flores, 168', neighborhood: 'Vila Nova' },
  { id: '2', address: 'Rua das Flores, 180', neighborhood: 'Vila Nova' },
];

export default function BuscarScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [rua, setRua] = useState('');
  const [numero, setNumero] = useState('');
  const [searched, setSearched] = useState(false);

  function handleSearch() {
    if (!rua.trim()) return;
    setSearched(true);
  }

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Buscar residência" back />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">

        <View style={s.field}>
          <Text style={s.label}>Rua / Avenida</Text>
          <TextInput
            style={s.input}
            placeholder="Ex: Rua das Flores"
            placeholderTextColor={colors.inkSoft}
            value={rua}
            onChangeText={setRua}
            returnKeyType="next"
          />
        </View>

        <View style={s.field}>
          <Text style={s.label}>Número</Text>
          <TextInput
            style={s.input}
            placeholder="Ex: 168"
            placeholderTextColor={colors.inkSoft}
            value={numero}
            onChangeText={setNumero}
            keyboardType="numeric"
            returnKeyType="search"
            onSubmitEditing={handleSearch}
          />
        </View>

        <Btn variant="primary" onPress={handleSearch}>
          Pesquisar
        </Btn>

        {searched && (
          <>
            <Text style={s.resultsLabel}>
              {MOCK_RESULTS.length} resultado{MOCK_RESULTS.length !== 1 ? 's' : ''} encontrado{MOCK_RESULTS.length !== 1 ? 's' : ''}
            </Text>

            <View style={s.listCard}>
              {MOCK_RESULTS.map((r, i) => (
                <TouchableOpacity
                  key={r.id}
                  style={[s.item, i < MOCK_RESULTS.length - 1 && s.itemBorder]}
                  onPress={() => router.push('/coletar/identificar')}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={s.itemAddress}>{r.address}</Text>
                    <Text style={s.itemSub}>{r.neighborhood}</Text>
                  </View>
                  <Text style={s.arrow}>›</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 12, paddingBottom: 24 },
  field: { gap: 4 },
  label: { fontSize: 13, fontWeight: '600', color: colors.ink2 },
  input: {
    borderWidth: 1.8,
    borderColor: colors.ink,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.paper,
    minHeight: 50,
  },
  resultsLabel: { fontSize: 13, fontWeight: '700', color: colors.ink2 },
  listCard: {
    borderWidth: 1.8,
    borderColor: colors.ink,
    borderRadius: 12,
    backgroundColor: colors.paper,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  itemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.hair2,
    borderStyle: 'dashed',
  },
  itemAddress: { fontWeight: '700', fontSize: 15, color: colors.ink },
  itemSub: { fontSize: 12, color: colors.ink3, marginTop: 2 },
  arrow: { fontSize: 20, color: colors.ink3 },
});
