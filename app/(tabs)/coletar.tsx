import { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { Btn } from '@/components/ui/Btn';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { ImovelService, ImovelProximo } from '@/services/ImovelService';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';

const imovelService = new ImovelService();

const DEFAULT_REGION = {
  latitude: -23.5505,
  longitude: -46.6335,
  latitudeDelta: 0.008,
  longitudeDelta: 0.008,
};

export default function ColetarScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const { isOnline } = useOfflineStatus();
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [imoveis, setImoveis] = useState<ImovelProximo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setUserCoords({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
    })();
  }, []);

  useEffect(() => {
    if (!userCoords) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await imovelService.getProximos(userCoords.latitude, userCoords.longitude);
        if (!cancelled) setImoveis(data.imoveis);
      } catch (e: unknown) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Erro ao carregar imóveis');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [userCoords]);

  const region = userCoords
    ? { ...userCoords, latitudeDelta: 0.008, longitudeDelta: 0.008 }
    : DEFAULT_REGION;

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Coletar" sub="Casas próximas" />

      {!isOnline && (
        <View style={s.offlineBanner}>
          <Text style={s.offlineText}>Modo offline — exibindo imóveis salvos localmente</Text>
        </View>
      )}

      <MapView
        ref={mapRef}
        style={s.map}
        provider={PROVIDER_DEFAULT}
        region={region}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {imoveis
          .filter(h => h.location?.coordinates)
          .map(h => (
            <Marker
              key={h.id}
              coordinate={{
                latitude: h.location!.coordinates[1],
                longitude: h.location!.coordinates[0],
              }}
              pinColor={h.coletado_hoje ? colors.ink3 : colors.accentInk}
              title={`${h.logradouro}, ${h.numero}`}
            />
          ))}
      </MapView>

      <ScrollView style={s.list} contentContainerStyle={s.listContent}>
        <Text style={s.listTitle}>Casas mais próximas</Text>

        {loading && (
          <View style={s.centerState}>
            <ActivityIndicator color={colors.accentInk} />
            <Text style={s.stateText}>Buscando imóveis próximos…</Text>
          </View>
        )}

        {!loading && error && (
          <View style={s.centerState}>
            <Text style={s.errorText}>{error}</Text>
            <TouchableOpacity
              onPress={() => setUserCoords(c => c ? { ...c } : null)}
              style={s.retryBtn}
            >
              <Text style={s.retryText}>Tentar novamente</Text>
            </TouchableOpacity>
          </View>
        )}

        {!loading && !error && !userCoords && (
          <View style={s.centerState}>
            <Text style={s.stateText}>Aguardando localização…</Text>
          </View>
        )}

        {!loading && !error && userCoords && imoveis.length === 0 && (
          <View style={s.centerState}>
            <Text style={s.stateText}>Nenhum imóvel encontrado nas proximidades.</Text>
          </View>
        )}

        {!loading && !error && imoveis.length > 0 && (
          <View style={s.listCard}>
            {imoveis.map((h, i) => (
              <TouchableOpacity
                key={h.id}
                style={[s.item, i < imoveis.length - 1 && s.itemBorder]}
                onPress={() => router.push({ pathname: '/coletar/identificar', params: { imovel_id: h.id } })}
              >
                <View style={[s.dot, h.coletado_hoje && s.dotDone]} />
                <View style={{ flex: 1 }}>
                  <Text style={s.itemAddress}>{h.logradouro}, {h.numero}</Text>
                  <Text style={s.itemDist}>{Math.round(h.distancia)} m de distância</Text>
                </View>
                <Text style={s.arrow}>›</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={s.actions}>
          <Btn
            variant="default"
            style={{ flex: 1 }}
            onPress={() => router.push('/coletar/buscar')}
          >
            ⌕  Buscar residência
          </Btn>
          <Btn
            variant="primary"
            style={{ flex: 1 }}
            onPress={() => router.push('/coletar/qrcode')}
          >
            ⌧  Ler QR Code
          </Btn>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  map: { height: 260 },
  list: { flex: 1 },
  listContent: { padding: 16, gap: 10, paddingBottom: 24 },
  listTitle: { fontSize: 13, fontWeight: '700', color: colors.ink2 },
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
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent,
  },
  dotDone: { backgroundColor: colors.ink3 },
  itemAddress: { fontWeight: '700', fontSize: 15, color: colors.ink },
  itemDist: { fontSize: 12, color: colors.ink3, marginTop: 2 },
  arrow: { fontSize: 20, color: colors.ink3 },
  actions: { flexDirection: 'row', gap: 10 },
  centerState: { alignItems: 'center', gap: 8, paddingVertical: 24 },
  stateText: { fontSize: 14, color: colors.ink3, textAlign: 'center' },
  errorText: { fontSize: 14, color: '#c0392b', textAlign: 'center' },
  retryBtn: { paddingVertical: 8, paddingHorizontal: 16 },
  retryText: { fontSize: 14, fontWeight: '700', color: colors.accentInk },
  offlineBanner: {
    backgroundColor: colors.warnSoft,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.warn,
  },
  offlineText: {
    fontSize: 12,
    color: colors.warn,
    fontWeight: '600',
    textAlign: 'center',
  },
});
