import { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TextInput, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Btn } from '@/components/ui/Btn';
import { ImovelService, ImovelBuscarItem } from '@/services/ImovelService';

const imovelService = new ImovelService();

export default function BuscarScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [rua, setRua] = useState('');
  const [numero, setNumero] = useState('');
  const [results, setResults] = useState<ImovelBuscarItem[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSearch() {
    const ruaTrim = rua.trim();
    if (!ruaTrim) return;

    setLoading(true);
    setError(null);
    setSearched(false);

    try {
      const data = await imovelService.buscarPorEndereco(ruaTrim);
      let imoveis = data.imoveis;
      const numeroTrim = numero.trim();
      if (numeroTrim) {
        imoveis = imoveis.filter(i => i.numero_endereco === numeroTrim);
      }
      setResults(imoveis);
      setSearched(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao buscar imóveis');
    } finally {
      setLoading(false);
    }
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
            autoCapitalize="words"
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

        {loading && (
          <View style={s.centerState}>
            <ActivityIndicator color={colors.accentInk} />
            <Text style={s.stateText}>Buscando…</Text>
          </View>
        )}

        {!loading && error && (
          <Text style={s.errorText}>{error}</Text>
        )}

        {!loading && !error && searched && (
          <>
            <Text style={s.resultsLabel}>
              {results.length} resultado{results.length !== 1 ? 's' : ''} encontrado{results.length !== 1 ? 's' : ''}
            </Text>

            {results.length === 0 ? (
              <Text style={s.stateText}>Nenhum imóvel encontrado para este endereço.</Text>
            ) : (
              <View style={s.listCard}>
                {results.map((r, i) => (
                  <TouchableOpacity
                    key={r.id}
                    style={[s.item, i < results.length - 1 && s.itemBorder]}
                    onPress={() => router.push({ pathname: '/coletar/identificar', params: { imovel_id: r.id } })}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={s.itemAddress}>{r.endereco}</Text>
                      <Text style={s.itemSub}>{r.bairro}</Text>
                    </View>
                    <Text style={s.arrow}>›</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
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
  centerState: { alignItems: 'center', gap: 8, paddingVertical: 16 },
  stateText: { fontSize: 14, color: colors.ink3, textAlign: 'center' },
  errorText: { fontSize: 14, color: '#c0392b', textAlign: 'center' },
});
