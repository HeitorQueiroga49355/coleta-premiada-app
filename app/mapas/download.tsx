import { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, PanResponder, ActivityIndicator, Alert,
} from 'react-native';
import MapView, { Circle, Region, PROVIDER_DEFAULT } from 'react-native-maps';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Btn } from '@/components/ui/Btn';
import { MapaService } from '@/services/MapaService';

const mapaService = new MapaService();

const DEFAULT_REGION: Region = {
  latitude: -23.5505,
  longitude: -46.6335,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

const MIN_RAIO = 1;
const MAX_RAIO = 10;
const THUMB_SIZE = 24;

type SliderProps = { value: number; onChange: (v: number) => void };

function RadiusSlider({ value, onChange }: SliderProps) {
  const trackWidthRef = useRef(300);
  const [trackWidth, setTrackWidth] = useState(300);
  const valueRef = useRef(value);
  const startValueRef = useRef(value);
  valueRef.current = value;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        startValueRef.current = valueRef.current;
      },
      onPanResponderMove: (_, gs) => {
        const usable = Math.max(1, trackWidthRef.current - THUMB_SIZE);
        const delta = gs.dx / usable;
        const raw = startValueRef.current + delta * (MAX_RAIO - MIN_RAIO);
        onChange(Math.max(MIN_RAIO, Math.min(MAX_RAIO, Math.round(raw))));
      },
    }),
  ).current;

  const ratio = (value - MIN_RAIO) / (MAX_RAIO - MIN_RAIO);
  const usable = Math.max(1, trackWidth - THUMB_SIZE);
  const thumbLeft = ratio * usable;
  const fillWidth = thumbLeft + THUMB_SIZE / 2;

  return (
    <View
      style={s.sliderContainer}
      onLayout={e => {
        const w = e.nativeEvent.layout.width;
        setTrackWidth(w);
        trackWidthRef.current = w;
      }}
      {...panResponder.panHandlers}
    >
      <View style={s.sliderTrack} />
      <View style={[s.sliderFill, { width: fillWidth }]} />
      <View style={[s.sliderThumb, { left: thumbLeft }]} />
    </View>
  );
}

export default function DownloadMapaScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);
  const [center, setCenter] = useState({
    latitude: DEFAULT_REGION.latitude,
    longitude: DEFAULT_REGION.longitude,
  });
  const [raio, setRaio] = useState(3);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = loc.coords;
      setCenter({ latitude, longitude });
      mapRef.current?.animateToRegion(
        { latitude, longitude, latitudeDelta: 0.05, longitudeDelta: 0.05 },
        500,
      );
    })();
  }, []);

  async function handleDownload() {
    setLoading(true);
    try {
      await mapaService.downloadMapa(center.latitude, center.longitude, raio);
      router.back();
    } catch (e: unknown) {
      Alert.alert('Erro', e instanceof Error ? e.message : 'Falha ao baixar mapa');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Baixar mapa" back />

      <MapView
        ref={mapRef}
        style={s.map}
        provider={PROVIDER_DEFAULT}
        initialRegion={DEFAULT_REGION}
        onRegionChangeComplete={r =>
          setCenter({ latitude: r.latitude, longitude: r.longitude })
        }
        showsUserLocation
        showsMyLocationButton={false}
      >
        <Circle
          center={center}
          radius={raio * 1000}
          strokeColor={colors.accentInk}
          fillColor={`${colors.accent}55`}
          strokeWidth={2}
        />
      </MapView>

      <View style={[s.panel, { paddingBottom: insets.bottom + 16 }]}>
        <Text style={s.raioLabel}>
          Raio de download:{' '}
          <Text style={s.raioValue}>{raio} km</Text>
        </Text>

        <RadiusSlider value={raio} onChange={setRaio} />

        <View style={s.extremes}>
          <Text style={s.extremeLabel}>{MIN_RAIO} km</Text>
          <Text style={s.extremeLabel}>{MAX_RAIO} km</Text>
        </View>

        {loading ? (
          <View style={s.loadingRow}>
            <ActivityIndicator color={colors.accentInk} />
            <Text style={s.loadingText}>Baixando imóveis…</Text>
          </View>
        ) : (
          <Btn variant="primary" onPress={handleDownload}>
            Baixar esta área
          </Btn>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  map: { flex: 1 },
  panel: {
    padding: 16,
    gap: 10,
    borderTopWidth: 1.5,
    borderTopColor: colors.ink,
    backgroundColor: colors.paper,
  },
  raioLabel: { fontSize: 14, color: colors.ink2, fontWeight: '600' },
  raioValue: { color: colors.accentInk, fontWeight: '700' },
  extremes: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -4 },
  extremeLabel: { fontSize: 12, color: colors.ink3 },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    justifyContent: 'center',
    paddingVertical: 8,
  },
  loadingText: { fontSize: 14, color: colors.ink3 },
  // Slider
  sliderContainer: { height: 40, justifyContent: 'center', position: 'relative' },
  sliderTrack: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 18,
    height: 4,
    backgroundColor: colors.hair2,
    borderRadius: 2,
  },
  sliderFill: {
    position: 'absolute',
    left: 0,
    top: 18,
    height: 4,
    backgroundColor: colors.accentInk,
    borderRadius: 2,
  },
  sliderThumb: {
    position: 'absolute',
    top: 8,
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: colors.accentInk,
    borderWidth: 3,
    borderColor: colors.paper,
  },
});
