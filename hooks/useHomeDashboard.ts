import { useCallback, useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { ColetaService, HistoricoItem, HistoricoResumo } from '@/services/ColetaService';
import {
  ColetaOfflineHistoricoItem,
  ColetaRepository,
} from '@/services/database/ColetaRepository';
import { useAuth } from '@/context/AuthContext';

const service = new ColetaService();

function mapOfflineToItem(r: ColetaOfflineHistoricoItem): HistoricoItem {
  const d = new Date(r.data_hora);
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false });
  const endereco = r.imovel_logradouro
    ? `${r.imovel_logradouro}, ${r.imovel_numero}`
    : r.imovel_id;
  return {
    id: r.offline_id,
    codigo: '',
    imovel: { id: r.imovel_id, numero_iptu: r.imovel_iptu ?? '', endereco },
    peso_kg: r.peso_total_kg.toFixed(1),
    data_hora: r.data_hora,
    hora,
    sincronizado: false,
  };
}

export function useHomeDashboard() {
  const { user } = useAuth();
  const [isOnline, setIsOnline] = useState(true);
  const [resumoHoje, setResumoHoje] = useState<HistoricoResumo | null>(null);
  const [resumoMes, setResumoMes] = useState<HistoricoResumo | null>(null);
  const [ultimaColeta, setUltimaColeta] = useState<HistoricoItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected === true && state.isInternetReachable !== false);
    });
    return unsub;
  }, []);

  const carregar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (isOnline) {
        const [resHoje, resMes] = await Promise.all([
          service.getHistorico('hoje', 1, 5),
          service.getHistorico('mes', 1, 1),
        ]);
        setResumoHoje(resHoje.resumo);
        setResumoMes(resMes.resumo);
        setUltimaColeta(resHoje.coletas[0] ?? null);
      } else {
        const rows = await ColetaRepository.getHistoricoLocal('hoje');
        setResumoHoje({
          total_coletas: rows.length,
          total_kg: rows.reduce((sum, r) => sum + r.peso_total_kg, 0),
        });
        setResumoMes(null);
        setUltimaColeta(rows.length > 0 ? mapOfflineToItem(rows[0]) : null);
      }
    } catch (err) {
      console.log(err)
      setError('Não foi possível carregar os dados.');
    } finally {
      setLoading(false);
    }
  }, [isOnline]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  return { user, resumoHoje, resumoMes, ultimaColeta, loading, error, recarregar: carregar };
}
