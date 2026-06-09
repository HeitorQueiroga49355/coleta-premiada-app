import { ApiService } from './ApiService';
import { MapaRepository, MapaRow } from './database/MapaRepository';
import { ImovelRepository } from './database/ImovelRepository';
import type { ImovelProximo } from './database/ImovelRepository';

type ProximosResponse = { imoveis: ImovelProximo[]; total: number };

function gerarNome(): string {
  const d = new Date();
  const dia = String(d.getDate()).padStart(2, '0');
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const sec = String(d.getSeconds()).padStart(2, '0');
  return `Baixado ${dia}/${mes} ${h}:${min}:${sec}`;
}

function toParaSalvar(imoveis: ImovelProximo[]) {
  return imoveis.map(im => ({
    id: im.id,
    id_externo: im.id_externo,
    logradouro: im.logradouro,
    numero: im.numero,
    complemento: im.complemento,
    bairro: im.bairro,
    elegivel: im.elegivel,
    location: im.location,
  }));
}

export class MapaService extends ApiService {
  constructor() {
    super('imoveis/');
  }

  async downloadMapa(lat: number, lng: number, raioKm: number): Promise<MapaRow> {
    const raioMetros = Math.round(raioKm * 1000);
    const res = await this.get<ProximosResponse>(
      `proximos?lat=${lat}&lng=${lng}&raio=${raioMetros}`,
    );
    const { imoveis } = res.data;

    await ImovelRepository.upsertMany(toParaSalvar(imoveis));

    const mapaId = await MapaRepository.insert({
      nome: gerarNome(),
      lat,
      lng,
      raio: raioKm,
      ultima_atualizacao: new Date().toISOString(),
    });

    await MapaRepository.saveImovelLinks(mapaId, imoveis.map(im => im.id));

    return (await MapaRepository.getById(mapaId))!;
  }

  async atualizarMapa(mapa: MapaRow): Promise<void> {
    const raioMetros = Math.round(mapa.raio * 1000);
    const res = await this.get<ProximosResponse>(
      `proximos?lat=${mapa.lat}&lng=${mapa.lng}&raio=${raioMetros}`,
    );
    const { imoveis } = res.data;

    await ImovelRepository.upsertMany(toParaSalvar(imoveis));
    await MapaRepository.deleteImovelLinks(mapa.id);
    await MapaRepository.saveImovelLinks(mapa.id, imoveis.map(im => im.id));
    await MapaRepository.updateUltimaAtualizacao(mapa.id, new Date().toISOString());
  }
}
