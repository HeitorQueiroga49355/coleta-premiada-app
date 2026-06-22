import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Btn } from '@/components/ui/Btn';
import { useAuth } from '@/context/AuthContext';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { useHistorico } from '@/hooks/useHistorico';

export default function PerfilScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { isOnline, coletasPendentes, mapasCount, refresh } = useOfflineStatus();
  const { resumo: resumoHoje, loading: loadingHoje } = useHistorico();

  const iniciais = user?.nome
    ? user.nome.split(' ').slice(0, 2).map(p => p[0]).join('').toUpperCase()
    : '?';

  const handleLogout = () => {
    Alert.alert(
      'Sair do aplicativo',
      'Deseja encerrar sua sessão?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Perfil" />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body}>
        {/* Avatar + nome */}
        <View style={s.avatarRow}>
          <View style={s.avatar}>
            <Text style={s.avatarText}>{iniciais}</Text>
          </View>
          <View>
            <Text style={s.name}>{user?.nome ?? '—'}</Text>
            <Text style={s.muted}>Matrícula {user?.matricula ?? '—'}</Text>
            <Text style={s.muted}>
              {user?.cargo ?? 'Agente de coleta'}{user?.zona ? ` · ${user.zona}` : ''}
            </Text>
          </View>
        </View>

        {/* Status de conectividade */}
        <View style={[s.connectivityBadge, isOnline ? s.badgeOnline : s.badgeOffline]}>
          <View style={[s.dot, isOnline ? s.dotOnline : s.dotOffline]} />
          <Text style={[s.badgeText, isOnline ? s.badgeTextOnline : s.badgeTextOffline]}>
            {isOnline ? 'Online' : 'Sem conexão — modo offline'}
          </Text>
        </View>

        <Card variant="soft">
          <Text style={s.sectionLabel}>Hoje</Text>
          <View style={s.kpiRow}>
            <View style={s.kpi}>
              <Text style={s.kpiValue}>
                {loadingHoje ? '—' : String(resumoHoje?.total_coletas ?? 0)}
              </Text>
              <Text style={s.kpiLabel}>imóveis</Text>
            </View>
            <View style={s.kpi}>
              <Text style={s.kpiValue}>
                {loadingHoje ? '—' : (resumoHoje?.total_kg ?? 0).toFixed(1).replace('.', ',')}
              </Text>
              <Text style={s.kpiLabel}>kg</Text>
            </View>
          </View>
        </Card>

        {/* Sincronização offline */}
        <TouchableOpacity onPress={() => { refresh(); router.push('/sincronizacao'); }}>
          <Card style={s.menuItem}>
            <View style={s.rowBetween}>
              <View>
                <Text style={s.menuTitle}>Sincronização</Text>
                <Text style={s.menuSub}>
                  {coletasPendentes === 0
                    ? 'Tudo sincronizado'
                    : `${coletasPendentes} coleta${coletasPendentes > 1 ? 's' : ''} aguardando envio`}
                </Text>
              </View>
              {coletasPendentes > 0 && (
                <View style={s.warnBadge}>
                  <Text style={s.warnBadgeText}>{coletasPendentes}</Text>
                </View>
              )}
            </View>
          </Card>
        </TouchableOpacity>

        {/* Mapas offline */}
        <Card style={s.menuItem}>
          <View style={s.rowBetween}>
            <View>
              <Text style={s.menuTitle}>Mapas offline</Text>
              <Text style={s.menuSub}>
                {mapasCount === 0
                  ? 'Nenhum mapa baixado'
                  : `${mapasCount} mapa${mapasCount > 1 ? 's' : ''} disponível${mapasCount > 1 ? 'is' : ''} offline`}
              </Text>
            </View>
            <Text style={s.arrow}>›</Text>
          </View>
        </Card>

        <Card style={s.menuItem}>
          <View style={s.rowBetween}>
            <View>
              <Text style={s.menuTitle}>Informações do app</Text>
              <Text style={s.menuSub}>Versão 0.1 · Coleta Premiada</Text>
            </View>
            <Text style={s.arrow}>›</Text>
          </View>
        </Card>

        <Btn variant="ghost" onPress={handleLogout}>
          Sair do aplicativo
        </Btn>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 14, paddingBottom: 24 },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  avatarText: { fontWeight: '700', fontSize: 24, color: colors.accentInk },
  name: { fontWeight: '700', fontSize: 18, color: colors.ink },
  muted: { fontSize: 13, color: colors.ink3, marginTop: 2 },
  connectivityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  badgeOnline: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  badgeOffline: { backgroundColor: colors.warnSoft, borderColor: colors.warn },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotOnline: { backgroundColor: colors.accent },
  dotOffline: { backgroundColor: colors.warn },
  badgeText: { fontSize: 13, fontWeight: '600' },
  badgeTextOnline: { color: colors.accentInk },
  badgeTextOffline: { color: colors.warn },
  sectionLabel: { fontSize: 12, color: colors.ink3, fontWeight: '600', marginBottom: 12 },
  kpiRow: { flexDirection: 'row', justifyContent: 'space-around' },
  kpi: { alignItems: 'center' },
  kpiValue: { fontWeight: '700', fontSize: 26, color: colors.ink },
  kpiLabel: { fontSize: 12, color: colors.ink3, fontWeight: '500', marginTop: 2 },
  menuItem: { padding: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  menuTitle: { fontWeight: '700', fontSize: 16, color: colors.ink },
  menuSub: { fontSize: 13, color: colors.ink3, marginTop: 2 },
  warnBadge: {
    backgroundColor: colors.warn,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  warnBadgeText: { color: 'white', fontWeight: '700', fontSize: 13 },
  arrow: { fontSize: 20, color: colors.ink3 },
});
