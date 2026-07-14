import { useEffect, useRef } from 'react';
import * as FileSystem from 'expo-file-system/legacy';
import NetInfo from '@react-native-community/netinfo';
import { ColetaRepository } from '@/services/database/ColetaRepository';
import { ColetaService } from '@/services/ColetaService';

const coletaService = new ColetaService();

export function useAutoSync() {
  const syncingRef = useRef(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;

    const unsubscribe = NetInfo.addEventListener(state => {
      const isOnline = state.isConnected === true && state.isInternetReachable !== false;
      if (!isOnline || syncingRef.current) return;

      if (timer) clearTimeout(timer);
      timer = setTimeout(async () => {
        if (syncingRef.current) return;
        syncingRef.current = true;
        try {
          const pendentes = await ColetaRepository.getAllPendentes();
          if (pendentes.length === 0) return;

          for (const r of pendentes) {
            let tempUri: string | null = null;
            try {
              const form = new FormData();
              form.append('offline_id', r.offline_id);
              form.append('imovel_id', r.imovel_id);
              form.append('peso_total_kg', String(r.peso_total_kg));
              form.append('data_hora', r.data_hora);
              form.append('observacoes', r.observacoes || '');
              if (r.foto_base64) {
                tempUri = `${FileSystem.cacheDirectory}foto_${r.offline_id}.jpg`;
                await FileSystem.writeAsStringAsync(tempUri, r.foto_base64, {
                  encoding: FileSystem.EncodingType.Base64,
                });
                form.append('foto', { uri: tempUri, name: 'foto.jpg', type: 'image/jpeg' } as any);
              }
              await coletaService.criarColeta(form);
              await ColetaRepository.markEnviada(r.offline_id);
            } catch (e: any) {
              const httpStatus = e?.response?.status;
              if (httpStatus >= 400 && httpStatus < 500) {
                await ColetaRepository.markErro(
                  r.offline_id,
                  e?.response?.data?.error ?? e?.message ?? 'Erro de validação',
                );
              }
            } finally {
              if (tempUri) await FileSystem.deleteAsync(tempUri, { idempotent: true });
            }
          }

          await ColetaRepository.deleteEnviadas();
        } catch {
          // background sync — errors are silent
        } finally {
          syncingRef.current = false;
        }
      }, 1000);
    });

    return () => {
      if (timer) clearTimeout(timer);
      unsubscribe();
    };
  }, []);
}
