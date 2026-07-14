import { useCallback, useEffect, useRef, useState } from 'react';
import * as FileSystem from 'expo-file-system/legacy';
import { useOfflineStatus } from './useOfflineStatus';
import { ColetaRepository, ColetaOfflineRow } from '@/services/database/ColetaRepository';
import { ColetaService, SincronizacaoStatus } from '@/services/ColetaService';

const coletaService = new ColetaService();

export type UseSincronizacaoResult = {
  pendentes: ColetaOfflineRow[];
  statusAPI: SincronizacaoStatus | null;
  loading: boolean;
  syncing: boolean;
  erro: string | null;
  sincronizar: () => Promise<void>;
  refresh: () => Promise<void>;
};

export function useSincronizacao(): UseSincronizacaoResult {
  const { isOnline, refresh: refreshOfflineStatus } = useOfflineStatus();
  const [pendentes, setPendentes] = useState<ColetaOfflineRow[]>([]);
  const [statusAPI, setStatusAPI] = useState<SincronizacaoStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const wasOnlineRef = useRef(isOnline);
  const syncingRef = useRef(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await ColetaRepository.getAllPendentes();
      setPendentes(rows);
      if (isOnline) {
        const st = await coletaService.getSincronizacaoStatus();
        setStatusAPI(st);
      } else {
        setStatusAPI(null);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [isOnline]);

  const sincronizar = useCallback(async () => {
    if (!isOnline || syncingRef.current) return;
    syncingRef.current = true;
    setSyncing(true);
    setErro(null);
    try {
      const rows = await ColetaRepository.getAllPendentes();
      if (rows.length === 0) return;

      for (const r of rows) {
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
          // erros de rede ficam como 'pendente' para nova tentativa
        } finally {
          if (tempUri) await FileSystem.deleteAsync(tempUri, { idempotent: true });
        }
      }

      await ColetaRepository.deleteEnviadas();
      await refresh();
      await refreshOfflineStatus();
    } catch (e: any) {
      setErro(e?.message ?? 'Erro ao sincronizar');
    } finally {
      syncingRef.current = false;
      setSyncing(false);
    }
  }, [isOnline, refresh, refreshOfflineStatus]);

  useEffect(() => {
    if (isOnline && !wasOnlineRef.current) {
      sincronizar();
    }
    wasOnlineRef.current = isOnline;
  }, [isOnline, sincronizar]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { pendentes, statusAPI, loading, syncing, erro, sincronizar, refresh };
}
