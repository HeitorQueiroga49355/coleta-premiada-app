import { useState } from 'react';
import * as FileSystem from 'expo-file-system/legacy';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Steps } from '@/components/ui/Steps';
import { Btn } from '@/components/ui/Btn';
import { ColetaRepository } from '@/services/database/ColetaRepository';
import { ColetaService } from '@/services/ColetaService';
import { FotoStore } from '@/store/FotoStore';

const coletaService = new ColetaService();

type Params = {
  imovel_id: string;
  endereco: string;
  morador: string;
  peso_total_kg: string;
  observacoes: string;
};

function formatPeso(raw: string): string {
  const n = parseFloat(raw) || 0;
  return n.toFixed(1).replace('.', ',') + ' kg';
}

function formatDataHora(iso: string): string {
  const d = new Date(iso);
  const dia = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `${dia} · ${hora}`;
}

export default function ConfirmarScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    imovel_id = '',
    endereco = '—',
    morador = '—',
    peso_total_kg = '0',
    observacoes = '',
  } = useLocalSearchParams<Params>();

  const [saving, setSaving] = useState(false);
  const dataHora = new Date().toISOString();

  async function salvar() {
    if (saving) return;
    setSaving(true);
    try {
      const fotoBase64 = FotoStore.get();
      const pesoNum = parseFloat(String(peso_total_kg)) || 0;

      // 1. Salva no SQLite sempre — garantia offline
      const offline_id = await ColetaRepository.save({
        imovel_id: String(imovel_id),
        peso_total_kg: pesoNum,
        data_hora: dataHora,
        foto_base64: fotoBase64,
        observacoes: String(observacoes),
      });

      // 2. Tenta enviar para a API imediatamente
      let sincronizado = false;
      let tempUri: string | null = null;
      try {
        const form = new FormData();
        form.append('offline_id', offline_id);
        form.append('imovel_id', String(imovel_id));
        form.append('peso_total_kg', String(pesoNum));
        form.append('data_hora', dataHora);
        form.append('observacoes', String(observacoes));
        if (fotoBase64) {
          tempUri = `${FileSystem.cacheDirectory}foto_${offline_id}.jpg`;
          await FileSystem.writeAsStringAsync(tempUri, fotoBase64, {
            encoding: FileSystem.EncodingType.Base64,
          });
          form.append('foto', { uri: tempUri, name: 'foto.jpg', type: 'image/jpeg' } as any);
        }
        await coletaService.criarColeta(form);
        await ColetaRepository.markEnviada(offline_id);
        sincronizado = true;
      } catch (err){
        console.log(err)
        // offline ou erro pontual — useAutoSync vai reenviar depois
      } finally {
        if (tempUri) await FileSystem.deleteAsync(tempUri, { idempotent: true });
      }

      FotoStore.clear();

      router.replace({
        pathname: '/coletar/sucesso',
        params: {
          offline_id,
          endereco: String(endereco),
          peso_total_kg: String(peso_total_kg),
          sincronizado: sincronizado ? 'true' : 'false',
        },
      });
    } catch {
      setSaving(false);
    }
  }

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Confirmar coleta" sub="4 de 4 · conferir antes de salvar" back />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body}>
        <Steps total={4} current={4} />

        <Card>
          <Text style={s.cardSectionLabel}>Imóvel</Text>
          <Text style={s.address}>{String(endereco)}</Text>
          {String(morador).length > 0 && (
            <Text style={s.muted}>Morador: {String(morador)}</Text>
          )}
        </Card>

        <Card>
          <Text style={s.cardSectionLabel}>Peso</Text>
          <Text style={s.weightValue}>{formatPeso(String(peso_total_kg))}</Text>
        </Card>

        <Card variant="soft">
          <View style={s.rowBetween}>
            <Text style={s.muted}>Foto</Text>
            <Text style={s.muted}>
              {FotoStore.get().length > 0 ? '✓ anexada' : '— sem foto'}
            </Text>
          </View>
          <View style={[s.rowBetween, { marginTop: 8 }]}>
            <Text style={s.muted}>Data e hora</Text>
            <Text style={s.muted}>{formatDataHora(dataHora)}</Text>
          </View>
          {String(observacoes).length > 0 && (
            <View style={[s.rowBetween, { marginTop: 8 }]}>
              <Text style={s.muted}>Observação</Text>
              <Text style={[s.muted, { flex: 1, textAlign: 'right', marginLeft: 8 }]}>
                {String(observacoes)}
              </Text>
            </View>
          )}
        </Card>

        <Btn variant="primary" onPress={salvar}>
          {saving ? 'Salvando...' : '✓  Salvar coleta'}
        </Btn>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 14, paddingBottom: 24 },
  cardSectionLabel: { fontSize: 12, fontWeight: '700', color: colors.ink3, marginBottom: 4 },
  address: { fontWeight: '700', fontSize: 17, color: colors.ink },
  muted: { fontSize: 13, color: colors.ink3, marginTop: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  weightValue: { fontWeight: '700', fontSize: 22, color: colors.ink, marginTop: 4 },
});
