import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { ColetaDetalhe, ColetaService } from '@/services/ColetaService';

const service = new ColetaService();

function formatDataHora(iso: string) {
  const d = new Date(iso);
  const date = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  const time = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false });
  return `${date} · ${time}`;
}

export default function DetalheScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [coleta, setColeta] = useState<ColetaDetalhe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    service
      .getColeta(id)
      .then(data => setColeta(data))
      .catch(() => setError('Não foi possível carregar a coleta.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <View style={[s.screen, { paddingTop: insets.top }]}>
        <AppBar title="Detalhe da coleta" back />
        <View style={s.center}>
          <ActivityIndicator color={colors.ink3} />
        </View>
      </View>
    );
  }

  if (error || !coleta) {
    return (
      <View style={[s.screen, { paddingTop: insets.top }]}>
        <AppBar title="Detalhe da coleta" back />
        <View style={s.center}>
          <Text style={s.errorText}>{error ?? 'Coleta não encontrada.'}</Text>
        </View>
      </View>
    );
  }

  const peso = parseFloat(coleta.peso_total_kg).toFixed(1).replace('.', ',');

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Detalhe da coleta" sub={`#${coleta.codigo.toLowerCase()}`} back />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body}>

        <Card variant="accent">
          <View style={s.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={s.dateText}>{formatDataHora(coleta.data_hora)}</Text>
              <Text style={s.address}>{coleta.imovel.endereco}</Text>
              <Text style={s.muted}>iptu {coleta.imovel.numero_iptu}</Text>
            </View>
            <Chip variant={coleta.sincronizado ? 'on' : 'default'} dot>
              {coleta.sincronizado ? 'sincronizado' : 'pendente'}
            </Chip>
          </View>
        </Card>

        <Card>
          <Text style={s.cardSectionLabel}>Peso</Text>
          <Text style={s.weightValue}>{peso} <Text style={s.weightUnit}>kg</Text></Text>
        </Card>

        {coleta.foto_url ? (
          <Image source={{ uri: coleta.foto_url }} style={s.photo} resizeMode="cover" />
        ) : (
          <View style={s.photoPlaceholder}>
            <Text style={s.placeholderText}>sem foto</Text>
          </View>
        )}

        <Card variant="soft">
          <View style={s.rowBetween}>
            <Text style={s.rowLabel}>Agente</Text>
            <Text style={s.rowValue}>{coleta.coletor.nome}</Text>
          </View>
          {coleta.imovel.bairro ? (
            <View style={[s.rowBetween, { marginTop: 8 }]}>
              <Text style={s.rowLabel}>Bairro</Text>
              <Text style={s.rowValue}>{coleta.imovel.bairro}</Text>
            </View>
          ) : null}
          {coleta.imovel.morador ? (
            <View style={[s.rowBetween, { marginTop: 8 }]}>
              <Text style={s.rowLabel}>Morador</Text>
              <Text style={s.rowValue}>{coleta.imovel.morador}</Text>
            </View>
          ) : null}
          <View style={[s.rowBetween, { marginTop: 8 }]}>
            <Text style={s.rowLabel}>Matrícula</Text>
            <Text style={s.rowValue}>{coleta.coletor.matricula}</Text>
          </View>
          <View style={[s.rowBetween, { marginTop: 8 }]}>
            <Text style={s.rowLabel}>Código</Text>
            <Text style={s.rowValue}>#{coleta.codigo.toLowerCase()}</Text>
          </View>
          {coleta.observacoes ? (
            <View style={[s.rowBetween, { marginTop: 8 }]}>
              <Text style={s.rowLabel}>Observações</Text>
              <Text style={[s.rowValue, { flex: 1, textAlign: 'right' }]}>{coleta.observacoes}</Text>
            </View>
          ) : null}
        </Card>

      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 14, paddingBottom: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { fontSize: 14, color: colors.warn },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dateText: { fontSize: 13, fontWeight: '700', color: colors.ink3 },
  address: { fontWeight: '700', fontSize: 17, color: colors.ink, marginTop: 2 },
  muted: { fontSize: 13, color: colors.ink3, marginTop: 2 },
  cardSectionLabel: { fontSize: 12, fontWeight: '700', color: colors.ink3, marginBottom: 4 },
  weightValue: { fontWeight: '700', fontSize: 22, color: colors.ink, marginTop: 4 },
  weightUnit: { fontSize: 14, color: colors.ink3, fontWeight: '500' },
  photo: {
    height: 200,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.hair,
  },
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
