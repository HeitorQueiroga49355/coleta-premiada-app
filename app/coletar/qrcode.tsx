import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';

export default function QrCodeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    if (!permission?.granted) requestPermission();
  }, []);

  function handleBarCode({ data }: { data: string }) {
    if (scanned) return;
    setScanned(true);
    router.replace({ pathname: '/coletar/identificar', params: { tipo: 'qrcode', valor: data } });
  }

  if (!permission) return <View style={s.screen} />;

  if (!permission.granted) {
    return (
      <View style={[s.screen, s.center, { paddingTop: insets.top }]}>
        <Text style={s.permText}>Câmera bloqueada</Text>
        <Text style={s.permSub}>Permita o acesso à câmera para ler o QR Code.</Text>
        <TouchableOpacity style={s.permBtn} onPress={requestPermission}>
          <Text style={s.permBtnText}>Permitir câmera</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={s.backLink}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={s.screen}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={scanned ? undefined : handleBarCode}
      />

      <View style={[s.overlay, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Text style={s.backBtnText}>‹ Voltar</Text>
        </TouchableOpacity>
      </View>

      <View style={s.frame}>
        <View style={s.reticle}>
          <View style={[s.corner, s.tl]} />
          <View style={[s.corner, s.tr]} />
          <View style={[s.corner, s.bl]} />
          <View style={[s.corner, s.br]} />
        </View>
        <Text style={s.hint}>Aponte para o QR Code da residência</Text>
      </View>
    </View>
  );
}

const CORNER = 22;
const BORDER = 3;

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#000' },
  center: { alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 },
  permText: { fontWeight: '700', fontSize: 18, color: colors.ink },
  permSub: { fontSize: 14, color: colors.ink3, textAlign: 'center' },
  permBtn: {
    marginTop: 8,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.accent,
  },
  permBtnText: { fontWeight: '700', fontSize: 16, color: '#0e1f14' },
  backLink: { fontSize: 14, color: colors.ink3, marginTop: 4 },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0 },
  backBtn: { marginLeft: 16 },
  backBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  frame: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  reticle: {
    width: 220,
    height: 220,
  },
  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderColor: '#fff',
  },
  tl: { top: 0, left: 0, borderTopWidth: BORDER, borderLeftWidth: BORDER },
  tr: { top: 0, right: 0, borderTopWidth: BORDER, borderRightWidth: BORDER },
  bl: { bottom: 0, left: 0, borderBottomWidth: BORDER, borderLeftWidth: BORDER },
  br: { bottom: 0, right: 0, borderBottomWidth: BORDER, borderRightWidth: BORDER },
  hint: { color: '#fff', fontSize: 14, fontWeight: '600', textAlign: 'center', opacity: 0.9 },
});
