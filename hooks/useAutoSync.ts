import { useEffect, useRef } from 'react';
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

          const payload = pendentes.map(r => ({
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
