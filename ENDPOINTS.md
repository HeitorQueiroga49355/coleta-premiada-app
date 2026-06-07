# Mapeamento de Endpoints — Coleta Premiada App

> Revisado em 2026-06-07. Baseado na leitura direta dos arquivos:
> `cp-collection-ms/coleta/views.py`, `serializers.py`, `models.py`, `coletores/views.py`,
> e todas as telas em `app/`.

---

## Arquitetura de Comunicação

```
┌─────────────────────────┐
│   coleta-premiada-app   │  ← App mobile (coletor)
│   React Native / Expo   │
└────────────┬────────────┘
             │  REST/JWT
             ▼
┌─────────────────────────┐
│    cp-collection-ms     │  ← Microserviço (Django + MongoDB)
│  (único backend do app) │
└────────────┬────────────┘
             │  RabbitMQ (fila: "coletas")
             ▼
┌─────────────────────────┐
│   Coleta-Premiada Core  │  ← Core (Django + PostgreSQL)
│  (o app NÃO acessa este)│  pontuação, benefícios, moradores
└─────────────────────────┘
```

**O app fala APENAS com `cp-collection-ms`.** O core recebe os dados via fila RabbitMQ.

---

## Regras de Negócio Confirmadas

| Regra | Decisão |
|---|---|
| Rota do dia | **Não existe** — coletor visita livremente, sem rota pré-definida |
| Tipo de material | **Não é registrado** — apenas o peso total da coleta |
| Upload de foto | Enviada via `foto_base64` ou `foto_url` no próprio `POST /api/coletas`. Não haverá endpoint separado de fotos. |
| Autenticação | JWT Bearer Token |
| Sincronização offline | Suportada via `POST /api/sincronizar` (batch) |
| Pontos | **Não retornados pelo ms** — calculados e armazenados no core; as telas que exibem pontos precisam de novo endpoint ou devem ser redesenhadas |

---

## Telas × Endpoints Necessários

### 1. Login (`/app/login.tsx`)

| Ação | Endpoint | Status |
|---|---|---|
| Autenticar coletor | `POST /api/auth/login` | ✅ Existe |

**Payload enviado:**
```json
{ "matricula": "AGT001", "senha": "..." }
```
**Resposta real** (lida diretamente de `coletores/views.py:LoginView`):
```json
{
  "token": "<jwt_access_token>",
  "user": {
    "id": "...",
    "nome": "...",
    "matricula": "...",
    "email": "...",
    "avatar_url": null,
    "zona": "...",
    "role": "coletor"
  }
}
```
> ⚠️ **Correção:** O campo retornado é `role`, **não** `cargo`. `cargo` só aparece em `GET /api/me`.

---

### 2. Registro (`POST /api/auth/register`)

> Endpoint existente mas **não documentado anteriormente**.

| Ação | Endpoint | Status |
|---|---|---|
| Cadastrar novo coletor | `POST /api/auth/register` | ✅ Existe |

**Payload:**
```json
{ "matricula": "AGT001", "senha": "...", "nome": "...", "email": "...", "zona": "...", "cargo": "..." }
```
**Resposta:** idêntica ao login (token + user).

---

### 3. Home / Progresso do Dia (`/app/(tabs)/index.tsx`)

| Ação | Endpoint | Status |
|---|---|---|
| Dados do coletor logado | `GET /api/me` | ✅ Existe |
| Coletas feitas hoje | `GET /api/coletas/historico?tipo_periodo=hoje` | ✅ Existe |
| Pontos acumulados | `GET /api/me/pontos` ou similar | ❌ **FALTANDO** |

**Resposta real de `GET /api/me`** (`coletores/views.py:MeView`):
```json
{
  "id": "...",
  "nome": "...",
  "matricula": "...",
  "email": "...",
  "avatar_url": null,
  "zona": "...",
  "cargo": "..."
}
```

**Resposta real de `GET /api/coletas/historico`** (`coleta/views.py:ColetaHistoricoView`):
```json
{
  "coletas": [ ... ],
  "resumo": {
    "total_coletas": 14,
    "total_kg": 87.4
  },
  "page": 1,
  "total_pages": 1
}
```
> ⚠️ **Correção:** O campo de total é `resumo.total_coletas` e `resumo.total_kg`, **não** `total`.

**Decisão tomada:** pontos e progresso para prêmio removidos da Home. A tela exibe apenas kg coletados hoje, coletas realizadas e kg no mês.

---

### 4. Tela de Coletar / Mapa (`/app/(tabs)/coletar.tsx`)

> Atualmente usa dados **mockados** (array `HOUSES` hardcoded).

| Ação | Endpoint | Status |
|---|---|---|
| Imóveis próximos ao GPS | `GET /api/imoveis/proximos?lat=X&lng=Y&raio=200` | ✅ Existe |

**Resposta real** (`coleta/views.py:ImovelProximosView`):
```json
{
  "imoveis": [
    {
      "id": "...",
      "id_externo": "...",
      "logradouro": "Rua das Flores",
      "numero": "168",
      "bairro": "Vila Nova",
      "complemento": "",
      "elegivel": true,
      "distancia": 65.3,
      "coletado_hoje": false
    }
  ],
  "total": 3
}
```

---

### 5. Buscar Residência (`/app/coletar/buscar.tsx`)

> Tela nova (não estava no ENDPOINTS.md anterior). Permite busca por rua + número.

| Ação | Endpoint | Status |
|---|---|---|
| Buscar por endereço | `GET /api/imoveis/buscar?tipo=endereco&valor=rua+flores` | ⚠️ **Existe com limitação** |

> ⚠️ **Problema crítico:** `ImovelBuscarView.get()` usa `qs.first()` — retorna **apenas 1 imóvel**.
> A tela `buscar.tsx` exibe uma lista de resultados. O endpoint precisa ser alterado para
> retornar múltiplos imóveis quando `tipo=endereco` (usando `qs.all()` + paginação).
>
> A tela envia `rua` e `numero` separados — o app deve combinar como `valor=rua+numero`
> ou pesquisar apenas por rua e filtrar numero no cliente.

---

### 6. Leitor QR Code (`/app/coletar/qrcode.tsx`)

> Tela nova, já implementada com `expo-camera`. Faz a leitura mas ainda **não passa o valor
> escaneado** para a próxima tela (`identificar.tsx`).

| Ação | Endpoint | Status |
|---|---|---|
| Buscar por QR Code | `GET /api/imoveis/buscar?tipo=qrcode&valor=<id>` | ✅ Existe |

**Pendência no app:** `handleBarCode({ data })` deve passar `data` via router params para
`identificar.tsx`, que então chama o endpoint com `tipo=qrcode&valor=<data>`.

---

### 7. Fluxo de Coleta — Step 1: Identificar (`/app/coletar/identificar.tsx`)

| Ação | Endpoint | Status |
|---|---|---|
| Buscar por número IPTU | `GET /api/imoveis/buscar?tipo=numero&valor=12345` | ✅ Existe |
| Buscar por endereço | `GET /api/imoveis/buscar?tipo=endereco&valor=rua+flores` | ⚠️ Retorna 1 resultado |
| Buscar por QR Code | `GET /api/imoveis/buscar?tipo=qrcode&valor=<id>` | ✅ Existe |
| Detalhes do imóvel | `GET /api/imoveis/<id>` | ✅ Existe |

**Resposta real de `GET /api/imoveis/buscar`** (`ImovelBuscarSerializer`):
```json
{
  "id": "...",
  "numero_iptu": "12345678",
  "endereco": "Rua das Flores, 168",
  "numero_endereco": "168",
  "bairro": "Vila Nova",
  "morador": "José S.",
  "elegivel": true,
  "location": { "type": "Point", "coordinates": [-46.634, -23.551] },
  "ultimo_coleta": {
    "data": "2026-04-14",
    "peso_kg": 4.1
  }
}
```
> ⚠️ **Correção:** O campo é `ultimo_coleta` (não `historico_coletas[0]`). `location` retorna GeoJSON.

**Resposta real de `GET /api/imoveis/<id>`** (`ImovelDetailSerializer`):
```json
{
  "id": "...",
  "numero_iptu": "12345678",
  "endereco": "Rua das Flores, 168",
  "numero_endereco": "168",
  "bairro": "Vila Nova",
  "complemento": "",
  "morador": "José S.",
  "telefone": "",
  "elegivel": true,
  "motivo_inelegivel": null,
  "location": { "type": "Point", "coordinates": [-46.634, -23.551] },
  "historico_coletas": [
    { "data": "2026-04-14", "peso_kg": 4.1 },
    { "data": "2026-03-28", "peso_kg": 3.8 }
  ],
  "total_coletas": 12
}
```

---

### 8. Fluxo de Coleta — Step 2: Pesar (`/app/coletar/pesar.tsx`)

> Nenhuma chamada de API nesta etapa. O coletor digita o peso total. Tipo de material **não é registrado**.

---

### 9. Fluxo de Coleta — Step 3: Foto (`/app/coletar/foto.tsx`)

| Ação | Endpoint | Status |
|---|---|---|
| Upload da foto | Incluir `foto_base64` ou `foto_url` no `POST /api/coletas` | ✅ Já suportado pelo serializer |

**Decisão:** não haverá endpoint separado de fotos. O app captura a foto, converte para base64 e envia no campo `foto_base64` junto com o payload da coleta.

---

### 10. Fluxo de Coleta — Step 4: Confirmar (`/app/coletar/confirmar.tsx`)

| Ação | Endpoint | Status |
|---|---|---|
| Registrar coleta | `POST /api/coletas` | ✅ Existe |

**Payload enviado** (`ColetaInputSerializer`):
```json
{
  "imovel_id": "507f1f...",
  "peso_total_kg": "3.200",
  "data_hora": "2026-06-07T10:30:00Z",
  "foto_url": "https://...",
  "foto_base64": "<opcional, alternativa a foto_url>",
  "observacoes": "",
  "offline_id": "uuid-gerado-no-app"
}
```

**Resposta real** (`ColetaOutputSerializer`):
```json
{
  "id": "...",
  "codigo": "ABCD-1234",
  "imovel_id": "...",
  "coletor_id": "...",
  "status": "confirmada",
  "data_hora": "2026-06-07T10:30:00Z",
  "peso_total_kg": "3.200",
  "foto_url": "https://...",
  "offline_id": "uuid",
  "sincronizado": true
}
```
> ⚠️ **Correção:** A resposta retorna `imovel_id` e `coletor_id` (strings planas), **não** objetos aninhados.

**Decisão tomada:** pontuação por kg e pontos ganhos removidos da tela de confirmação.

---

### 11. Histórico (`/app/(tabs)/historico.tsx`)

| Ação | Endpoint | Status |
|---|---|---|
| Lista do histórico | `GET /api/coletas/historico` | ✅ Existe |

**Query params disponíveis:**
- `tipo_periodo=hoje|ontem|semana|mes` (default: `hoje`)
- `data=YYYY-MM-DD` (sobrescreve o periodo)
- `page=1`, `limit=30`

**Item real do histórico** (`ColetaHistoricoItemSerializer`):
```json
{
  "id": "...",
  "codigo": "ABCD-1234",
  "imovel": {
    "id": "...",
    "numero_iptu": "12345678",
    "endereco": "Rua das Flores, 168"
  },
  "peso_kg": "3.2",
  "data_hora": "2026-06-07T07:28:00Z",
  "hora": "07:28",
  "sincronizado": true
}
```
> ⚠️ **Correção:** O campo de peso é `peso_kg` (não `peso_total_kg`). Há campo `hora` (HH:MM string).

**Decisão tomada:** cores por tipo de material e card de pontos removidos do histórico. Cada item exibe apenas endereço, peso e horário.

---

### 12. Detalhe da Coleta (`/app/historico/detalhe.tsx`)

| Ação | Endpoint | Status |
|---|---|---|
| Detalhes da coleta | `GET /api/coletas/<id>` | ✅ Existe |

**Resposta real** (`ColetaDetailSerializer`):
```json
{
  "id": "...",
  "codigo": "ABCD-1234",
  "imovel": {
    "id": "...",
    "numero_iptu": "12345678",
    "endereco": "Rua das Flores, 168",
    "bairro": "Vila Nova",
    "morador": "José S."
  },
  "coletor": {
    "id": "...",
    "nome": "Marcos Silva",
    "matricula": "AGT001"
  },
  "peso_total_kg": "3.200",
  "data_hora": "2026-06-07T07:28:00Z",
  "foto_url": "https://...",
  "sincronizado": true,
  "status": "confirmada"
}
```
> ⚠️ **Atenção:** `observacoes` existe no modelo mas **não está incluído** no `ColetaDetailSerializer`.
> Adicionar ao serializer se a tela precisar exibir o campo.

**Decisão tomada:** tipo de material, swatch de cor e pontos removidos do detalhe. A tela exibe apenas peso total.

---

### 13. Perfil (`/app/(tabs)/perfil.tsx`)

| Ação | Endpoint | Status |
|---|---|---|
| Dados do perfil | `GET /api/me` | ✅ Existe |
| Logout | `POST /api/auth/logout` | ✅ Existe |

**Decisão tomada:** pontos do turno e "Rota de hoje" removidos do perfil.

---

### 14. Sincronização (`/app/sincronizacao.tsx`)

| Ação | Endpoint | Status |
|---|---|---|
| Status da fila offline | `GET /api/sincronizacao/status` | ✅ Existe |
| Sincronizar em lote | `POST /api/sincronizar` | ✅ Existe |

**Resposta real de `GET /api/sincronizacao/status`** (`SincronizacaoStatusView`):
```json
{
  "pendentes": 2,
  "sincronizadas_hoje": 5,
  "ultima_sincronizacao": "2026-06-07T06:31:00Z",
  "conectado": true,
  "proxima_tentativa_automatica": null,
  "detalhes": [
    {
      "offline_id": "...",
      "imovel": "Rua das Flores, 168",
      "status": "pendente",
      "tentativas": 1,
      "erro": null
    }
  ]
}
```
> ⚠️ **Correção:** Campos `conectado` e `proxima_tentativa_automatica` existem mas não eram documentados.
> `ultima_sincronizacao` usa `criado_em` (não `data_hora`) do registro mais recente sincronizado.

**Payload de `POST /api/sincronizar`** (`SincronizarView`):
```json
{
  "coletas": [
    {
      "offline_id": "uuid",
      "imovel_id": "...",
      "peso_total_kg": "3.200",
      "data_hora": "2026-06-07T07:28:00Z",
      "foto_url": "...",
      "observacoes": ""
    }
  ]
}
```

**Resposta** (200 OK se nenhum erro; 207 Multi-Status se houve algum erro):
```json
{
  "sincronizadas": 2,
  "erros": 0,
  "resultados": [
    { "offline_id": "...", "sucesso": true, "coleta_id": "...", "erro": null }
  ]
}
```

---

## Resumo: Endpoints Existentes × Faltando

### ✅ Endpoints que JÁ existem no `cp-collection-ms`

| Método | Endpoint | Usado em |
|---|---|---|
| `POST` | `/api/auth/register` | (registro — não usado na UI ainda) |
| `POST` | `/api/auth/login` | Login |
| `POST` | `/api/auth/logout` | Perfil |
| `GET` | `/api/me` | Home, Perfil |
| `GET` | `/api/imoveis/buscar?tipo=&valor=` | Identificar, Buscar, QR Code |
| `GET` | `/api/imoveis/proximos?lat=&lng=&raio=` | Tela Coletar (mapa) |
| `GET` | `/api/imoveis/<id>` | Identificar imóvel |
| `POST` | `/api/coletas` | Confirmar coleta |
| `GET` | `/api/coletas/<id>` | Detalhe da coleta |
| `GET` | `/api/coletas/historico` | Histórico, Home |
| `GET` | `/api/coletas/pendentes` | (disponível, não usado pela UI atualmente) |
| `POST` | `/api/sincronizar` | Sincronização |
| `GET` | `/api/sincronizacao/status` | Sincronização |

### ❌ Endpoints que FALTAM no `cp-collection-ms`

Nenhum endpoint faltando. Pontos não serão expostos pelo ms — o app exibe apenas dados de peso e coletas.

---

## Problemas nos Endpoints Existentes

Todos os problemas anteriores foram resolvidos no `cp-collection-ms`:

| Endpoint | Problema | Status |
|---|---|---|
| `GET /api/imoveis/buscar?tipo=endereco` | Usava `qs.first()` — retornava apenas 1 resultado | ✅ Corrigido: retorna `qs[:limit]` com `many=True` |
| `GET /api/coletas/<id>` | `observacoes` não estava no serializer | ✅ Corrigido: `observacoes` incluído no `ColetaDetailSerializer` |

---

## Lacunas de Dados nas Telas (UI × API)

Todos os dados não suportados foram removidos das telas:

| Dado | Decisão |
|---|---|
| Pontos acumulados / do turno | Removido de Home, Histórico, Confirmar, Detalhe, Perfil — ms não expõe pontos |
| Progresso para próximo prêmio | Removido da Home |
| Tipo de material (plástico, papel...) | Removido de Histórico, Confirmar, Detalhe, Sucesso — não é registrado pela regra de negócio |
| Pontuação por kg / pontos ganhos | Removido de Confirmar, Detalhe, Sucesso |
| Rota atribuída (ex: R-12) | Removido do Perfil — não existe pela regra de negócio |

---

## Pendências de Tela

| Tela | Situação | Ação Necessária |
|---|---|---|
| `(tabs)/coletar.tsx` | Usa `HOUSES` mockado | Integrar `GET /api/imoveis/proximos` com GPS real |
| `coletar/buscar.tsx` | Usa `MOCK_RESULTS` | Integrar `GET /api/imoveis/buscar?tipo=endereco` |
| `coletar/qrcode.tsx` | Não passa `data` para `identificar.tsx` | Passar valor escaneado via router params |
| `coletar/identificar.tsx` | Dados mockados | Integrar os 3 modos de busca (`numero`, `qrcode`, `endereco`) |
| `coletar/confirmar.tsx` | Dados mockados; pontos e material removidos | Integrar dados reais do fluxo (imovel, peso, coletor) |
| `(tabs)/historico.tsx` | Dados mockados; pontos e material removidos | Integrar `GET /api/coletas/historico` |
| `historico/detalhe.tsx` | Dados mockados; pontos e material removidos | Integrar `GET /api/coletas/<id>` |
| `(tabs)/index.tsx` | Dados mockados; pontos e prêmio removidos | Integrar `GET /api/me` e `GET /api/coletas/historico?tipo_periodo=hoje` |
| `(tabs)/perfil.tsx` | Dados mockados; pontos e rota removidos | Integrar `GET /api/me` |
| `sincronizacao.tsx` | Dados mockados | Integrar `GET /api/sincronizacao/status` e `POST /api/sincronizar` |

---

## Próximos Passos de Implementação

### No `cp-collection-ms`
> Todos os problemas anteriores foram resolvidos. Nenhuma alteração pendente.

### No App
1. Integrar HTTP client (`axios` ou `fetch`) com interceptor de JWT
2. Armazenar token com `expo-secure-store`
3. Implementar camada offline com `expo-sqlite` ou `@react-native-async-storage`
4. Passar valor do QR Code de `qrcode.tsx` para `identificar.tsx` via router params
5. Integrar cada tela com seu respectivo endpoint (ver tabela de Pendências de Tela)
