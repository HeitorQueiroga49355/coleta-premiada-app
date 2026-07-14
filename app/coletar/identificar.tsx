import { useEffect, useRef, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TextInput, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Steps } from '@/components/ui/Steps';
import { Btn } from '@/components/ui/Btn';
import { Chip } from '@/components/ui/Chip';
import { ImovelService, ImovelDetail } from '@/services/ImovelService';

type ChipMode = 'numero' | 'qrcode' | 'endereco';

type ImovelDisplay = {
  id: string;
  endereco: string;
  bairro: string;
  complemento: string;
  morador: string;
  telefone: string;
  elegivel: boolean;
  motivo_inelegivel: string | null;
  ultimo_coleta: { data: string; peso_kg: number } | null;
  total_coletas: number;
};

type Params = {
  imovel_id?: string;
  qrcode?: string;
};

const imovelService = new ImovelService();

function formatDate(iso: string): string {
  const [, mes, dia] = iso.split('-');
  return `${dia}/${mes}`;
}

function formatPeso(kg: number): string {
  return kg.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

function fromDetail(item: ImovelDetail): ImovelDisplay {
  return {
    id: item.id,
    endereco: item.endereco,
    bairro: item.bairro,
    complemento: item.complemento,
    morador: item.morador,
    telefone: item.telefone,
    elegivel: item.elegivel,
    motivo_inelegivel: item.motivo_inelegivel,
    ultimo_coleta: item.historico_coletas[0] ?? null,
    total_coletas: item.total_coletas,
  };
}

export default function IdentificarScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { imovel_id, qrcode } = useLocalSearchParams<Params>();

  const initialMode: ChipMode =
    imovel_id ? 'endereco' :
    qrcode ? 'qrcode' :
    'numero';

  const [mode, setMode] = useState<ChipMode>(initialMode);
  const [iptuInput, setIptuInput] = useState('');
  const [imovel, setImovel] = useState<ImovelDisplay | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const autoFetched = useRef(false);

  useEffect(() => {
    if (autoFetched.current) return;
    autoFetched.current = true;

    if (imovel_id) {
      fetchImovel(() => imovelService.getById(imovel_id).then(fromDetail));
    } else if (qrcode) {
      fetchImovel(async () => {
        const found = await imovelService.buscarPorQrCode(qrcode);
        return fromDetail(await imovelService.getById(found.id));
      });
    }
  }, []);

  async function fetchImovel(fn: () => Promise<ImovelDisplay>) {
    setLoading(true);
    setError(null);
    setImovel(null);
    try {
      setImovel(await fn());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Erro ao buscar imóvel');
    } finally {
      setLoading(false);
    }
  }

  function handleChip(chip: ChipMode) {
    if (chip === mode) return;
    if (chip === 'qrcode') {
      router.push('/coletar/qrcode');
      return;
    }
    if (chip === 'endereco') {
      router.push('/coletar/buscar');
      return;
    }
    setMode('numero');
    setImovel(null);
    setError(null);
  }

  function handleBuscar() {
    const iptu = iptuInput.trim().replace(/\D/g, '');
    if (!iptu) return;
    fetchImovel(async () => {
      const found = await imovelService.buscarPorNumero(iptu);
      return fromDetail(await imovelService.getById(found.id));
    });
  }

  function handleConfirmar() {
    if (!imovel) return;
    router.push({
      pathname: '/coletar/pesar',
      params: {
        imovel_id: imovel.id,
        endereco: imovel.endereco,
        morador: imovel.morador,
      },
    });
  }

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Identificar imóvel" sub="1 de 4 · Conferir dados" back />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        <Steps total={4} current={1} />

        <View style={s.chipRow}>
          <Chip variant={mode === 'numero' ? 'on' : undefined} onPress={() => handleChip('numero')}>
            Número
          </Chip>
          <Chip variant={mode === 'qrcode' ? 'on' : undefined} onPress={() => handleChip('qrcode')}>
            QR Code
          </Chip>
          <Chip variant={mode === 'endereco' ? 'on' : undefined} onPress={() => handleChip('endereco')}>
            Endereço
          </Chip>
        </View>

        {mode === 'numero' && (
          <View style={s.field}>
            <Text style={s.fieldLabel}>Número do imóvel (do IPTU)</Text>
            <View style={s.inputRow}>
              <TextInput
                style={s.input}
                placeholder="Ex: 12345678"
                placeholderTextColor={colors.inkSoft}
                value={iptuInput}
                onChangeText={setIptuInput}
                keyboardType="numeric"
                returnKeyType="search"
                onSubmitEditing={handleBuscar}
                autoFocus={!imovel && !loading}
              />
              <TouchableOpacity style={s.searchBtn} onPress={handleBuscar}>
                <Text style={s.searchBtnText}>Buscar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {mode === 'qrcode' && !imovel && !loading && !error && (
          <Text style={s.hintText}>Lendo QR Code…</Text>
        )}

        {loading && (
          <View style={s.centerState}>
            <ActivityIndicator color={colors.accentInk} />
            <Text style={s.stateText}>Buscando imóvel…</Text>
          </View>
        )}

        {!loading && error && (
          <Text style={s.errorText}>{error}</Text>
        )}

        {!loading && !error && imovel && (
          <>
            <Card variant="accent">
              <Text style={s.foundTitle}>Imóvel encontrado</Text>
              <Text style={s.address}>{imovel.endereco}</Text>
              {!!imovel.complemento && (
                <Text style={s.complement}>{imovel.complemento}</Text>
              )}
              <Text style={s.neighborhood}>{imovel.bairro}</Text>
              <View style={s.divider} />

              <View style={s.rowBetween}>
                <Text style={s.rowLabel}>Morador</Text>
                <Text style={s.rowValue}>{imovel.morador || '—'}</Text>
              </View>

              {!!imovel.telefone && (
                <View style={s.rowBetween}>
                  <Text style={s.rowLabel}>Telefone</Text>
                  <Text style={s.rowValue}>{imovel.telefone}</Text>
                </View>
              )}

              <View style={s.rowBetween}>
                <Text style={s.rowLabel}>Pode participar</Text>
                {imovel.elegivel ? (
                  <Text style={[s.rowValue, { color: colors.accentInk }]}>✓ Sim</Text>
                ) : (
                  <Text style={[s.rowValue, { color: '#c0392b' }]}>✗ Não</Text>
                )}
              </View>

              {!imovel.elegivel && !!imovel.motivo_inelegivel && (
                <Text style={s.motivoText}>{imovel.motivo_inelegivel}</Text>
              )}

              <View style={s.rowBetween}>
                <Text style={s.rowLabel}>Última coleta</Text>
                <Text style={s.rowLabel}>
                  {imovel.ultimo_coleta
                    ? `${formatDate(imovel.ultimo_coleta.data)} · ${formatPeso(imovel.ultimo_coleta.peso_kg)} kg`
                    : 'Nenhuma'}
                </Text>
              </View>

              <View style={s.rowBetween}>
                <Text style={s.rowLabel}>Total de coletas</Text>
                <Text style={s.rowLabel}>{imovel.total_coletas}</Text>
              </View>
            </Card>

            {imovel.elegivel ? (
              <Btn variant="primary" onPress={handleConfirmar}>
                Confirmar e pesar →
              </Btn>
            ) : (
              <Text style={s.inelegivelText}>Este imóvel não está elegível para participar.</Text>
            )}
            <Btn variant="ghost" onPress={() => { setImovel(null); setError(null); }}>
              Não é este imóvel
            </Btn>
          </>
        )}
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
  inputRow: { flexDirection: 'row', gap: 8, alignItems: 'stretch' },
  input: {
    flex: 1,
    borderWidth: 1.8,
    borderColor: colors.ink,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 14,
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
    backgroundColor: colors.paper,
    letterSpacing: 1,
    minHeight: 50,
  },
  searchBtn: {
    borderWidth: 1.8,
    borderColor: colors.ink,
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
  searchBtnText: { fontSize: 14, fontWeight: '700', color: colors.paper },
  foundTitle: { fontSize: 13, fontWeight: '700', color: colors.accentInk },
  address: { fontWeight: '700', fontSize: 17, color: colors.ink, marginTop: 4 },
  complement: { fontSize: 13, color: colors.ink3, marginTop: 1 },
  neighborhood: { fontSize: 13, color: colors.ink3, marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.hair, marginVertical: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  rowLabel: { fontSize: 13, color: colors.ink3 },
  rowValue: { fontSize: 13, fontWeight: '700', color: colors.ink },
  motivoText: { fontSize: 12, color: '#c0392b', marginTop: 4, fontStyle: 'italic' },
  centerState: { alignItems: 'center', gap: 8, paddingVertical: 16 },
  stateText: { fontSize: 14, color: colors.ink3, textAlign: 'center' },
  errorText: { fontSize: 14, color: '#c0392b', textAlign: 'center' },
  hintText: { fontSize: 14, color: colors.ink3, textAlign: 'center', paddingVertical: 16 },
  inelegivelText: { fontSize: 14, color: '#c0392b', textAlign: 'center', fontWeight: '600' },
});
