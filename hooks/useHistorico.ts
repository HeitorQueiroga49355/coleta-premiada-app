import { useCallback, useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import {
  ColetaService,
  HistoricoFiltro,
  HistoricoItem,
  HistoricoResumo,
} from '@/services/ColetaService';
import {
  ColetaOfflineHistoricoItem,
  ColetaRepository,
} from '@/services/database/ColetaRepository';

const service = new ColetaService();

function mapOfflineItem(item: ColetaOfflineHistoricoItem): HistoricoItem {
  const d = new Date(item.data_hora);
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false });
  const endereco = item.imovel_logradouro
    ? `${item.imovel_logradouro}, ${item.imovel_numero}`
    : item.imovel_id;
  return {
    id: item.offline_id,
    codigo: '',
    imovel: { id: item.imovel_id, numero_iptu: item.imovel_iptu ?? '', endereco },
    peso_kg: item.peso_total_kg.toFixed(1),
    data_hora: item.data_hora,
    hora,
    sincronizado: false,
  };
}

export function useHistorico() {
  const [isOnline, setIsOnline] = useState(true);
  const [filtro, setFiltro] = useState<HistoricoFiltro>('hoje');
  const [coletas, setColetas] = useState<HistoricoItem[]>([]);
  const [resumo, setResumo] = useState<HistoricoResumo | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected === true && state.isInternetReachable !== false);
    });
    return unsub;
  }, []);

  const loadOnline = useCallback(async (f: HistoricoFiltro, p: number, append: boolean) => {
    const data = await service.getHistorico(f, p);
    setColetas(prev => (append ? [...prev, ...data.coletas] : data.coletas));
    setResumo(data.resumo);
    setPage(data.page);
    setTotalPages(data.total_pages);
  }, []);

  const loadOffline = useCallback(async (f: HistoricoFiltro) => {
    const rows = await ColetaRepository.getHistoricoLocal(f);
    const items = rows.map(mapOfflineItem);
    setColetas(items);
    setResumo({
      total_coletas: items.length,
      total_kg: rows.reduce((sum, r) => sum + r.peso_total_kg, 0),
    });
    setPage(1);
    setTotalPages(1);
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const task = isOnline ? loadOnline(filtro, 1, false) : loadOffline(filtro);
    task
      .catch((err) => {
        setError('Não foi possível carregar o histórico.')
      })
      .finally(() => setLoading(false));
  }, [filtro, isOnline, loadOnline, loadOffline]);

  const mudarFiltro = useCallback((f: HistoricoFiltro) => setFiltro(f), []);

  const carregarMais = useCallback(async () => {
    if (!isOnline || loadingMore || page >= totalPages) return;
    setLoadingMore(true);
    await loadOnline(filtro, page + 1, true).catch(() => {});
    setLoadingMore(false);
  }, [isOnline, loadingMore, page, totalPages, filtro, loadOnline]);

  const recarregar = useCallback(() => {
    setLoading(true);
    setError(null);
    const task = isOnline ? loadOnline(filtro, 1, false) : loadOffline(filtro);
    task
      .catch((err) => {
        setError('Não foi possível carregar o histórico.')
      })
      .finally(() => setLoading(false));
  }, [filtro, isOnline, loadOnline, loadOffline]);

  return {
    isOnline,
    filtro,
    mudarFiltro,
    coletas,
    resumo,
    loading,
    loadingMore,
    error,
    hasMore: isOnline && page < totalPages,
    carregarMais,
    recarregar,
  };
}
