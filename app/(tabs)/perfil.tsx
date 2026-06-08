import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Btn } from '@/components/ui/Btn';
import { useAuth } from '@/context/AuthContext';

export default function PerfilScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();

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
            // AuthGuard redireciona para /login automaticamente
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

        {/* Turno de hoje — ainda mockado */}
        <Card variant="soft">
          <Text style={s.sectionLabel}>Hoje</Text>
          <View style={s.kpiRow}>
            <View style={s.kpi}>
              <Text style={s.kpiValue}>14</Text>
              <Text style={s.kpiLabel}>imóveis</Text>
            </View>
            <View style={s.kpi}>
              <Text style={s.kpiValue}>87,4</Text>
              <Text style={s.kpiLabel}>kg</Text>
            </View>
          </View>
        </Card>

        {/* Acesso rápido */}
        <TouchableOpacity onPress={() => router.push('/sincronizacao')}>
          <Card style={s.menuItem}>
            <View style={s.rowBetween}>
              <View>
                <Text style={s.menuTitle}>Sincronização</Text>
                <Text style={s.menuSub}>5 coletas aguardando envio</Text>
              </View>
              <View style={s.warnBadge}>
                <Text style={s.warnBadgeText}>5</Text>
              </View>
            </View>
          </Card>
        </TouchableOpacity>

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
