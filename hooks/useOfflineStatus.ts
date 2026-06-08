import { useCallback, useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { ColetaRepository } from '@/services/database/ColetaRepository';
import { MapaRepository } from '@/services/database/MapaRepository';

export type OfflineStatus = {
  isOnline: boolean;
  coletasPendentes: number;
  mapasCount: number;
  refresh: () => Promise<void>;
};

export function useOfflineStatus(): OfflineStatus {
  const [isOnline, setIsOnline] = useState(true);
  const [coletasPendentes, setColetasPendentes] = useState(0);
  const [mapasCount, setMapasCount] = useState(0);

  const refresh = useCallback(async () => {
    try {
      const [coletas, mapas] = await Promise.all([
        ColetaRepository.countPendentes(),
        MapaRepository.count(),
      ]);
      setColetasPendentes(coletas);
      setMapasCount(mapas);
    } catch {
      // banco ainda não inicializado ou erro pontual — ignora
    }
  }, []);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected === true && state.isInternetReachable !== false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { isOnline, coletasPendentes, mapasCount, refresh };
}
