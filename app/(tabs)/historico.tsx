import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Btn } from '@/components/ui/Btn';
import { useHistorico } from '@/hooks/useHistorico';
import { HistoricoFiltro, HistoricoItem } from '@/services/ColetaService';

const FILTROS: { label: string; value: HistoricoFiltro }[] = [
  { label: 'hoje', value: 'hoje' },
  { label: 'ontem', value: 'ontem' },
  { label: 'semana', value: 'semana' },
];

export default function HistoricoScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isOnline, filtro, mudarFiltro, coletas, resumo, loading, loadingMore, error, hasMore, carregarMais, recarregar } =
    useHistorico();

  function renderItem({ item, index }: { item: HistoricoItem; index: number }) {
    const isLast = index === coletas.length - 1;
    return (
      <TouchableOpacity
        style={[s.listItem, !isLast && s.listItemBorder]}
        onPress={() => router.push({ pathname: '/historico/detalhe', params: { id: item.id } })}
        activeOpacity={0.7}
      >
        <View style={{ flex: 1 }}>
          <Text style={s.listTitle}>{item.imovel.endereco}</Text>
          <Text style={s.listMeta}>iptu {item.imovel.numero_iptu}</Text>
        </View>
        <View style={s.listRight}>
          <Text style={s.listTime}>{item.hora}</Text>
          {item.sincronizado && <View style={s.syncDot} />}
        </View>
      </TouchableOpacity>
    );
  }

  const header = (
    <>
      <View style={[s.topSection, { paddingTop: insets.top }]}>
        <AppBar title="Histórico" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={s.chipRow}
          contentContainerStyle={s.chipRowInner}
        >
          {FILTROS.map(f => (
            <Chip
              key={f.value}
              variant={filtro === f.value ? 'on' : 'default'}
              onPress={() => mudarFiltro(f.value)}
            >
              {f.label}
            </Chip>
          ))}
        </ScrollView>
      </View>

      {resumo && (
        <View style={s.kpiRow}>
          <Card style={s.kpiCard}>
            <Text style={s.cardLabel}>coletas</Text>
            <Text style={s.cardValue}>{resumo.total_coletas}</Text>
          </Card>
          <Card style={s.kpiCard}>
            <Text style={s.cardLabel}>total coletado</Text>
            <Text style={s.cardValue}>
              {parseFloat(String(resumo.total_kg)).toFixed(1)}{' '}
              <Text style={s.unit}>kg</Text>
            </Text>
          </Card>
        </View>
      )}

      {error && (
        <View style={s.errorBox}>
          <Text style={s.errorText}>{error}</Text>
          <Btn variant="ghost" onPress={recarregar} style={s.retryBtn}>
            tentar novamente
          </Btn>
        </View>
      )}

      {loading && (
        <View style={s.center}>
          <ActivityIndicator color={colors.ink3} />
        </View>
      )}

      {!loading && !error && coletas.length === 0 && (
        <View style={s.center}>
          <Text style={s.emptyText}>nenhuma coleta neste período</Text>
        </View>
      )}
    </>
  );

  return (
    <View style={s.screen}>
      <FlatList
        data={loading ? [] : coletas}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        ListHeaderComponent={header}
        contentContainerStyle={s.body}
        onEndReached={carregarMais}
        onEndReachedThreshold={0.3}
        ListFooterComponent={
          loadingMore ? (
            <View style={s.center}>
              <ActivityIndicator color={colors.ink3} size="small" />
            </View>
          ) : !isOnline && coletas.length > 0 ? (
            <View style={s.offlineBanner}>
              <Text style={s.offlineBannerText}>
                sem conexão — conecte-se para ver o histórico completo
              </Text>
            </View>
          ) : hasMore && coletas.length > 0 ? (
            <Btn variant="ghost" onPress={carregarMais} style={s.loadMoreBtn}>
              carregar mais
            </Btn>
          ) : null
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  topSection: { backgroundColor: colors.paper },
  body: { paddingBottom: 24 },
  chipRow: { marginTop: 10 },
  chipRowInner: { flexDirection: 'row', gap: 6, paddingHorizontal: 16, paddingVertical: 2, paddingBottom: 12 },
  kpiRow: { flexDirection: 'row', gap: 10, padding: 16, paddingTop: 0 },
  kpiCard: { flex: 1, padding: 12 },
  cardLabel: { fontSize: 12, color: colors.ink3, fontWeight: '600', marginBottom: 4 },
  cardValue: { fontWeight: '700', fontSize: 26, lineHeight: 28, color: colors.ink },
  unit: { fontSize: 13, color: colors.ink3, fontWeight: '500' },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    marginHorizontal: 16,
  },
  listItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.hair2,
    borderStyle: 'dashed',
  },
  listTitle: { fontWeight: '700', fontSize: 16, color: colors.ink },
  listMeta: { fontSize: 13, color: colors.ink3, fontWeight: '500', marginTop: 2 },
  listRight: { alignItems: 'flex-end', gap: 4 },
  listTime: { fontSize: 12, color: colors.ink3 },
  syncDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
  errorBox: { padding: 16, alignItems: 'center', gap: 8 },
  errorText: { fontSize: 14, color: colors.warn, textAlign: 'center' },
  retryBtn: { minHeight: 36, paddingVertical: 6 },
  loadMoreBtn: { marginHorizontal: 16, marginTop: 8, minHeight: 40, paddingVertical: 8 },
  center: { padding: 24, alignItems: 'center' },
  emptyText: { fontSize: 14, color: colors.ink3 },
  offlineBanner: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 12,
    borderWidth: 1.5,
    borderColor: colors.hair,
    borderRadius: 10,
    backgroundColor: colors.paper2,
    alignItems: 'center',
  },
  offlineBannerText: { fontSize: 13, color: colors.ink3, textAlign: 'center' },
});
