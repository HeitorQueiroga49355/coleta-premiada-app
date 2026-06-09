import { useCallback, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Modal, ActivityIndicator, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Btn } from '@/components/ui/Btn';
import { Card } from '@/components/ui/Card';
import { MapaRepository, MapaComContagem } from '@/services/database/MapaRepository';
import { MapaService } from '@/services/MapaService';

const mapaService = new MapaService();

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function MapasScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [mapas, setMapas] = useState<MapaComContagem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<MapaComContagem | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadMapas = useCallback(async () => {
    setLoading(true);
    try {
      setMapas(await MapaRepository.getAll());
    } catch {
      // banco ainda não disponível — ignora
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void loadMapas(); }, [loadMapas]));

  async function handleAtualizar() {
    if (!selected) return;
    setActionLoading(true);
    try {
      await mapaService.atualizarMapa(selected);
      setSelected(null);
      await loadMapas();
    } catch (e: unknown) {
      Alert.alert('Erro', e instanceof Error ? e.message : 'Falha ao atualizar mapa');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleExcluir() {
    if (!selected) return;
    setActionLoading(true);
    try {
      await MapaRepository.deleteById(selected.id);
      setSelected(null);
      await loadMapas();
    } catch (e: unknown) {
      Alert.alert('Erro', e instanceof Error ? e.message : 'Falha ao excluir mapa');
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Mapas baixados" back />

      {loading ? (
        <View style={s.center}>
          <ActivityIndicator color={colors.accentInk} />
        </View>
      ) : mapas.length === 0 ? (
        <View style={s.center}>
          <Text style={s.emptyText}>Nenhum mapa baixado ainda.</Text>
          <Text style={s.emptyHint}>Baixe um mapa para usar offline.</Text>
        </View>
      ) : (
        <FlatList
          data={mapas}
          keyExtractor={m => String(m.id)}
          contentContainerStyle={s.list}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => setSelected(item)} activeOpacity={0.75}>
              <Card style={s.card}>
                <Text style={s.nome}>{item.nome}</Text>
                <Text style={s.meta}>{item.raio} km · {item.imovel_count} imóveis</Text>
                <Text style={s.date}>Atualizado em {formatDate(item.ultima_atualizacao)}</Text>
              </Card>
            </TouchableOpacity>
          )}
        />
      )}

      <View style={[s.footer, { paddingBottom: insets.bottom + 8 }]}>
        <Btn variant="primary" onPress={() => router.push('/mapas/download')}>
          + Baixar novo mapa
        </Btn>
      </View>

      <Modal
        visible={!!selected}
        transparent
        animationType="slide"
        onRequestClose={() => !actionLoading && setSelected(null)}
      >
        <TouchableOpacity
          style={s.backdrop}
          onPress={() => !actionLoading && setSelected(null)}
          activeOpacity={1}
        />
        <View style={[s.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <Text style={s.sheetTitle}>{selected?.nome}</Text>
          <Text style={s.sheetMeta}>{selected?.raio} km · {selected?.imovel_count} imóveis</Text>

          {actionLoading ? (
            <View style={s.sheetLoading}>
              <ActivityIndicator color={colors.accentInk} />
            </View>
          ) : (
            <>
              <Btn variant="default" onPress={handleAtualizar} style={s.sheetBtn}>
                Atualizar
              </Btn>
              <Btn variant="danger" onPress={handleExcluir} style={s.sheetBtn}>
                Excluir
              </Btn>
              <Btn variant="ghost" onPress={() => setSelected(null)} style={s.sheetBtn}>
                Cancelar
              </Btn>
            </>
          )}
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8 },
  emptyText: { fontSize: 15, color: colors.ink3 },
  emptyHint: { fontSize: 13, color: colors.inkSoft },
  list: { padding: 16, gap: 10, paddingBottom: 16 },
  card: { padding: 14 },
  nome: { fontWeight: '700', fontSize: 16, color: colors.ink },
  meta: { fontSize: 13, color: colors.ink3, marginTop: 2 },
  date: { fontSize: 12, color: colors.inkSoft, marginTop: 4 },
  footer: {
    padding: 16,
    borderTopWidth: 1.5,
    borderTopColor: colors.ink,
    backgroundColor: colors.paper,
  },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    backgroundColor: colors.paper,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1.5,
    borderColor: colors.ink,
    padding: 20,
    gap: 10,
  },
  sheetTitle: { fontWeight: '700', fontSize: 18, color: colors.ink },
  sheetMeta: { fontSize: 13, color: colors.ink3, marginBottom: 4 },
  sheetBtn: {},
  sheetLoading: { paddingVertical: 24, alignItems: 'center' },
});
