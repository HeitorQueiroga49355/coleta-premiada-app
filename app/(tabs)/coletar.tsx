import { useEffect, useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { Btn } from '@/components/ui/Btn';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';

const HOUSES = [
  { id: '1', address: 'Rua das Flores, 142', lat: -23.5510, lng: -46.6340, dist: 65 },
  { id: '2', address: 'Rua das Flores, 156', lat: -23.5515, lng: -46.6335, dist: 90 },
  { id: '3', address: 'Rua das Flores, 168', lat: -23.5520, lng: -46.6328, dist: 140 },
  { id: '4', address: 'Rua das Flores, 180', lat: -23.5524, lng: -46.6320, dist: 210 },
  { id: '5', address: 'Av. Brasil, 530',     lat: -23.5505, lng: -46.6350, dist: 280 },
  { id: '6', address: 'Av. Brasil, 544',     lat: -23.5500, lng: -46.6355, dist: 340 },
];

export default function ColetarScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setUserCoords({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
    })();
  }, []);

  const region = userCoords
    ? { ...userCoords, latitudeDelta: 0.008, longitudeDelta: 0.008 }
    : { latitude: HOUSES[0].lat, longitude: HOUSES[0].lng, latitudeDelta: 0.008, longitudeDelta: 0.008 };

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Coletar" sub="Casas próximas" />

      <MapView
        ref={mapRef}
        style={s.map}
        provider={PROVIDER_DEFAULT}
        region={region}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {HOUSES.map(h => (
          <Marker
            key={h.id}
            coordinate={{ latitude: h.lat, longitude: h.lng }}
            pinColor={colors.accentInk}
            title={h.address}
          />
        ))}
      </MapView>

      <ScrollView style={s.list} contentContainerStyle={s.listContent}>
        <Text style={s.listTitle}>Casas mais próximas</Text>
        <View style={s.listCard}>
          {HOUSES.map((h, i) => (
            <TouchableOpacity
              key={h.id}
              style={[s.item, i < HOUSES.length - 1 && s.itemBorder]}
              onPress={() => router.push('/coletar/identificar')}
            >
              <View style={s.dot} />
              <View style={{ flex: 1 }}>
                <Text style={s.itemAddress}>{h.address}</Text>
                <Text style={s.itemDist}>{h.dist} m de distância</Text>
              </View>
              <Text style={s.arrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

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
  itemAddress: { fontWeight: '700', fontSize: 15, color: colors.ink },
  itemDist: { fontSize: 12, color: colors.ink3, marginTop: 2 },
  arrow: { fontSize: 20, color: colors.ink3 },
  actions: { flexDirection: 'row', gap: 10 },
});
