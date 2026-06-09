import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Btn } from '@/components/ui/Btn';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useSincronizacao } from '@/hooks/useSincronizacao';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { ColetaOfflineRow } from '@/services/database/ColetaRepository';

function formatHora(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '—';
  }
}

function formatUltimaSinc(iso: string | null): string {
  if (!iso) return 'nunca';
  try {
    const d = new Date(iso);
    const hoje = new Date();
    if (d.toDateString() === hoje.toDateString()) {
      return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  } catch {
    return '—';
  }
}

type ItemProps = { item: ColetaOfflineRow; isLast: boolean };

function PendenteItem({ item, isLast }: ItemProps) {
  const isErro = item.status === 'erro';
  return (
    <View style={[s.listItem, !isLast && s.listItemBorder]}>
      <View style={[s.num, isErro ? s.numErr : s.numNext]}>
        <Text style={[s.numText, isErro && s.numTextErr]}>{isErro ? '!' : '↑'}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.listTitle} numberOfLines={1}>
          {item.imovel_id || 'Imóvel não identificado'}
        </Text>
        <Text style={s.listMeta}>
          {item.peso_total_kg.toFixed(1).replace('.', ',')} kg · {formatHora(item.data_hora)}
        </Text>
      </View>
      {isErro && (
        <View style={s.errChip}>
          <Text style={s.errChipText}>erro</Text>
        </View>
      )}
    </View>
  );
}

export default function SincronizacaoScreen() {
  const insets = useSafeAreaInsets();
  const { isOnline } = useOfflineStatus();
  const { pendentes, statusAPI, loading, syncing, erro, sincronizar } = useSincronizacao();

  const totalPendentes = pendentes.length;
  const sincronizadasHoje = statusAPI?.sincronizadas_hoje ?? 0;
  const ultimaSinc = statusAPI?.ultima_sincronizacao ?? null;

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      {!isOnline && (
        <View style={s.banner}>
          <View style={s.dot} />
          <Text style={s.bannerText}>
            offline · {totalPendentes} {totalPendentes === 1 ? 'coleta aguardando' : 'coletas aguardando'} envio
          </Text>
        </View>
      )}

      <AppBar
        title="Sincronização"
        sub={isOnline ? 'conectado' : 'conexão indisponível'}
        back
      />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body}>
        <Card>
          <View style={s.rowBetween}>
            <Text style={s.cardSectionLabel}>Aguardando envio</Text>
            {loading
              ? <ActivityIndicator size="small" color={colors.ink3} />
              : <Text style={s.bigNum}>{totalPendentes}</Text>}
          </View>
          <View style={s.progressBar}>
            <View
              style={[
                s.progressFill,
                { width: isOnline ? '100%' : '0%' },
              ]}
            />
          </View>
          <Text style={s.muted}>
            {isOnline
              ? 'Toque em "Sincronizar agora" para enviar.'
              : 'O envio acontece quando voltar a internet.'}
          </Text>
        </Card>

        {erro && (
          <View style={s.errBanner}>
            <Text style={s.errBannerText}>{erro}</Text>
          </View>
        )}

        {totalPendentes > 0 && (
          <>
            <SectionHeader>Pendentes</SectionHeader>
            <Card style={{ padding: 0 }}>
              {pendentes.map((item, i) => (
                <PendenteItem key={item.offline_id} item={item} isLast={i === pendentes.length - 1} />
              ))}
            </Card>
          </>
        )}

        <Btn variant="primary" onPress={sincronizar}>
          {syncing ? 'Sincronizando...' : '↻  Sincronizar agora'}
        </Btn>

        <Card variant="soft">
          <Text style={s.cardSectionLabel}>Resumo</Text>
          <View style={[s.rowBetween, { marginTop: 4 }]}>
            <Text style={s.rowLabel}>Pendentes no celular</Text>
            <Text style={s.rowLabel}>{totalPendentes}</Text>
          </View>
          <View style={[s.rowBetween, { marginTop: 6 }]}>
            <Text style={s.rowLabel}>Sincronizadas hoje</Text>
            <Text style={s.rowLabel}>{sincronizadasHoje}</Text>
          </View>
          <View style={[s.rowBetween, { marginTop: 6 }]}>
            <Text style={s.rowLabel}>Último envio</Text>
            <Text style={s.rowLabel}>{formatUltimaSinc(ultimaSinc)}</Text>
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.ink,
    backgroundColor: colors.warnSoft,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.warn },
  bannerText: { fontSize: 13, fontWeight: '600', color: colors.ink, flex: 1 },
  body: { padding: 16, gap: 12, paddingBottom: 24 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardSectionLabel: { fontSize: 12, fontWeight: '700', color: colors.ink3 },
  bigNum: { fontWeight: '700', fontSize: 24, color: colors.ink },
  progressBar: {
    height: 6,
    backgroundColor: colors.hair2,
    borderRadius: 3,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: colors.accent },
  muted: { fontSize: 13, color: colors.ink3, marginTop: 4 },
  errBanner: {
    backgroundColor: colors.warnSoft,
    borderWidth: 1.5,
    borderColor: colors.warn,
    borderRadius: 8,
    padding: 12,
  },
  errBannerText: { fontSize: 13, color: colors.warn, fontWeight: '600' },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  listItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.hair2,
    borderStyle: 'dashed',
  },
  num: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numNext: { borderColor: colors.ink, backgroundColor: colors.paper },
  numErr: { borderColor: colors.warn, backgroundColor: colors.paper },
  numText: { fontWeight: '700', fontSize: 13, color: colors.ink },
  numTextErr: { color: colors.warn },
  listTitle: { fontWeight: '700', fontSize: 16, color: colors.ink },
  listMeta: { fontSize: 13, color: colors.ink3, fontWeight: '500', marginTop: 2 },
  errChip: {
    backgroundColor: colors.warnSoft,
    borderWidth: 1.5,
    borderColor: colors.warn,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  errChipText: { fontSize: 11, fontWeight: '600', color: colors.warn },
  rowLabel: { fontSize: 13, color: colors.ink3 },
});
