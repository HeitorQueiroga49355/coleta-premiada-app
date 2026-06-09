import { useCallback, useEffect, useRef, useState } from 'react';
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

      const payload = rows.map(r => ({
        offline_id: r.offline_id,
        imovel_id: r.imovel_id,
        peso_total_kg: r.peso_total_kg,
        data_hora: r.data_hora,
        foto_url: r.foto_url,
        observacoes: r.observacoes,
      }));

      const resultado = await coletaService.sincronizar(payload);

      for (const r of resultado.resultados) {
        if (r.sucesso && r.offline_id) {
          await ColetaRepository.markEnviada(r.offline_id);
        } else if (!r.sucesso && r.offline_id) {
          await ColetaRepository.markErro(r.offline_id, r.erro ?? 'Erro desconhecido');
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
