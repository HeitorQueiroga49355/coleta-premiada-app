import { useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Steps } from '@/components/ui/Steps';
import { Btn } from '@/components/ui/Btn';
import { FotoStore } from '@/store/FotoStore';

type Params = {
  imovel_id: string;
  endereco: string;
  morador: string;
  peso_total_kg: string;
};

export default function FotoScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<Params>();
  const [permission, requestPermission] = useCameraPermissions();
  const [fotoBase64, setFotoBase64] = useState<string>('');
  const [observacoes, setObservacoes] = useState('');
  const [capturing, setCapturing] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  async function tirarFoto() {
    if (capturing) return;
    setCapturing(true);
    try {
      const photo = await cameraRef.current?.takePictureAsync({ base64: true, quality: 0.6 });
      if (photo?.base64) {
        setFotoBase64(photo.base64);
      }
    } finally {
      setCapturing(false);
    }
  }

  function avancar(pular = false) {
    FotoStore.set(pular ? '' : fotoBase64);
    router.push({
      pathname: '/coletar/confirmar',
      params: {
        imovel_id: params.imovel_id ?? '',
        endereco: params.endereco ?? '',
        morador: params.morador ?? '',
        peso_total_kg: params.peso_total_kg ?? '0',
        observacoes,
      },
    });
  }

  const semPermissao = !permission?.granted;
  const comFoto = fotoBase64.length > 0;

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Tirar foto" sub="3 de 4 (opcional)" back />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body}>
        <Steps total={4} current={3} />

        <Text style={s.sectionTitle}>Foto do material (não é obrigatório)</Text>
        <Text style={s.subtitle}>A foto ajuda se houver dúvida sobre a coleta.</Text>

        <Card style={{ padding: 0, overflow: 'hidden' }}>
          {semPermissao ? (
            <View style={s.cameraArea}>
              <Text style={s.placeholderText}>câmera desabilitada</Text>
              <TouchableOpacity style={s.permissionBtn} onPress={requestPermission}>
                <Text style={s.permissionBtnText}>Habilitar câmera</Text>
              </TouchableOpacity>
            </View>
          ) : comFoto ? (
            <Image
              source={{ uri: `data:image/jpeg;base64,${fotoBase64}` }}
              style={s.cameraArea}
              resizeMode="cover"
            />
          ) : (
            <View style={s.cameraArea}>
              <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" />
              <TouchableOpacity style={s.shutterBtn} onPress={tirarFoto} disabled={capturing}>
                {capturing
                  ? <ActivityIndicator color={colors.paper} />
                  : <View style={s.shutterInner} />}
              </TouchableOpacity>
            </View>
          )}

          <View style={s.photoMeta}>
            <Text style={s.photoMetaText}>
              {comFoto ? 'foto capturada' : 'câmera ativa'}
            </Text>
            {comFoto && (
              <TouchableOpacity onPress={() => setFotoBase64('')}>
                <Text style={s.refreshIcon}>↻</Text>
              </TouchableOpacity>
            )}
          </View>
        </Card>

        <View style={s.field}>
          <Text style={s.fieldLabel}>Observação (opcional)</Text>
          <TextInput
            style={s.input}
            value={observacoes}
            onChangeText={setObservacoes}
            placeholder="ex.: material misturado, sacolas molhadas..."
            placeholderTextColor={colors.inkSoft}
            multiline
            numberOfLines={3}
          />
        </View>

        <Btn variant="primary" onPress={() => avancar(false)}>
          Continuar →
        </Btn>
        <Btn variant="ghost" onPress={() => avancar(true)}>
          pular esta etapa
        </Btn>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 14, paddingBottom: 24 },
  sectionTitle: { fontWeight: '700', fontSize: 17, color: colors.ink },
  subtitle: { fontSize: 13, color: colors.ink3 },
  cameraArea: {
    height: 220,
    backgroundColor: colors.hair2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  shutterBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.paper,
  },
  shutterInner: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.paper,
  },
  placeholderText: {
    fontSize: 11,
    color: colors.ink3,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  permissionBtn: {
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  permissionBtnText: { fontSize: 13, fontWeight: '600', color: colors.ink },
  photoMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
  },
  photoMetaText: { fontSize: 13, color: colors.ink3 },
  refreshIcon: { fontSize: 18, color: colors.ink3 },
  field: { gap: 4 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: colors.ink2 },
  input: {
    borderWidth: 1.8,
    borderColor: colors.ink,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 14,
    backgroundColor: colors.paper,
    fontSize: 15,
    color: colors.ink,
    textAlignVertical: 'top',
    minHeight: 80,
  },
});
