# coleta-premiada-app — App Mobile do Coletor

## Proposito do Sistema

O **App Mobile do Coletor** e a ferramenta de campo do ecossistema **Coleta Premiada**, utilizada exclusivamente pelos **coletores** (agentes de reciclagem). Diferente do portal web (que atende moradores e gestores), este app foi projetado para **uso em campo**, com foco em:

- **Registro agil de coletas** — o coletor escaneia um QR Code na lixeira do imovel ou busca o endereco, registra o peso dos materiais, tira uma foto e confirma. Tudo em poucos toques.
- **Suporte offline-first** — o app funciona sem conexao. Os dados sao salvos localmente em **SQLite** e sincronizados com o microservico de coleta (`cp-collection-ms`) assim que a rede estiver disponivel.
- **Busca geoespacial** — usando a localizacao do dispositivo, o app mostra imoveis proximos no mapa (via `react-native-maps`) ordenados por distancia, facilitando o planejamento da rota do coletor.
- **Captura de evidencias** — fotos das coletas sao tiradas diretamente pelo app (via `expo-camera`) e enviadas ao MinIO como comprovante visual.

### Fluxo do Coletor em Campo

```
┌──────────────────────────────────────────────────────────┐
│  App Mobile (Expo / React Native)                        │
│                                                          │
│  1. Coletor abre o app e faz login (JWT armazenado       │
│     no SecureStore)                                      │
│  2. App detecta localizacao GPS (expo-location)          │
│  3. Coletor seleciona um imovel proximo no mapa          │
│     OU escaneia QR Code na lixeira                       │
│  4. Registra a coleta:                                   │
│     - Peso dos materiais                                 │
│     - Foto (camera → upload MinIO)                       │
│     - Observacoes                                        │
│     → Salvo no SQLite local                              │
│  5. Quando online: sincroniza via POST /api/sincronizar  │
│     (idempotente por offline_id)                         │
└──────────────────────────────────────────────────────────┘
```

---

## Tecnologias

### Stack Principal

| Camada | Tecnologia | Versao |
|---|---|---|
| **Framework** | Expo (React Native) | SDK 54 |
| **Roteamento** | expo-router (file-based) | 6.x |
| **Linguagem** | TypeScript | 5.9 |
| **Banco Local (Offline)** | expo-sqlite | 16.x |
| **Mapa** | react-native-maps | 1.20 |
| **Camera** | expo-camera | 17.x |
| **Localizacao** | expo-location | 19.x |
| **Armazenamento Seguro** | expo-secure-store | 15.x |
| **Conectividade** | @react-native-community/netinfo | 11.4 |
| **Navegacao** | @react-navigation/bottom-tabs | 7.4 |
| **HTTP Client** | Axios | 1.17 |
| **Icones** | lucide-react-native + @expo/vector-icons | — |

### Bibliotecas e Suas Funcoes

| Biblioteca | Funcao |
|---|---|
| `expo` (SDK 54) | Plataforma que unifica desenvolvimento iOS/Android com build em cloud (EAS) |
| `expo-router` | Roteamento file-based com typed routes e React Compiler habilitado |
| `expo-sqlite` | Banco de dados SQLite local para armazenamento offline das coletas |
| `expo-camera` | Captura de fotos das coletas como evidencias visuais |
| `expo-location` | Obtem coordenadas GPS do dispositivo para busca de imoveis proximos e registro da localizacao da coleta |
| `expo-secure-store` | Armazena tokens JWT de forma segura (Keychain no iOS, Keystore no Android) |
| `react-native-maps` | Exibe mapa interativo com pins dos imoveis proximos |
| `@react-native-community/netinfo` | Monitora estado da rede (online/offline) para gerenciar fila de sincronizacao |
| `@react-navigation/bottom-tabs` | Navegacao por abas inferiores (Mapa, Coletas, Perfil, etc.) |
| `react-native-gesture-handler` + `reanimated` | Animacoes e gestos fluidos (swipe, pull-to-refresh, etc.) |
| `axios` | Cliente HTTP para APIs do MS de Coleta, com interceptors para refresh de JWT |
| `lucide-react-native` | Icones consistentes com o design system do ecossistema |
| `expo-image` | Carregamento performatico de imagens (fotos armazenadas no MinIO) |

### Estrutura do Projeto

```
coleta-premiada-app/
├── app/               # expo-router: telas e layouts (file-based routing)
├── components/        # Componentes reutilizaveis (cards de coleta, mapa, camera, etc.)
├── services/          # Cliente API (axios), sync service, storage helper
├── hooks/             # Hooks customizados (useLocation, useOfflineSync, useAuth)
├── context/           # Context providers (AuthContext, SyncContext)
├── store/             # Estado global (Zustand ou Context)
├── constants/         # Configuracoes, cores, endpoints
├── assets/            # Icones, splash screen, fontes
└── scripts/           # Scripts auxiliares (reset-project)
```

### Configuracao Expo (`app.json`)

```json
{
  "expo": {
    "scheme": "coletapremiadaapp",
    "newArchEnabled": true,
    "experiments": {
      "typedRoutes": true,
      "reactCompiler": true
    },
    "plugins": [
      "expo-router",
      "expo-splash-screen",
      "expo-secure-store",
      "expo-sqlite"
    ]
  }
}
```

Destaques:
- **New Architecture** habilitada — melhor performance de renderizacao nativa.
- **React Compiler** — otimizacoes automaticas de memoizacao (experimental, Expo SDK 54).
- **Typed Routes** — rotas estaticamente tipadas, eliminando erros de navegacao em tempo de compilacao.

---

## Instalacao

### Pre-requisitos

- [Node.js](https://nodejs.org/) 24+
- [Expo CLI](https://docs.expo.dev/get-started/installation/) (`npx expo`)
- Para build nativo: [Xcode](https://developer.apple.com/xcode/) (iOS) ou [Android Studio](https://developer.android.com/studio) (Android)
- Dispositivo fisico com **Expo Go** instalado, OU emulador iOS/Android

### Passo a Passo

**1. Clone o repositorio:**

```bash
git clone <url-do-repositorio> coleta-premiada-app
cd coleta-premiada-app
```

**2. Instale as dependencias:**

```bash
npm install
```

**3. Configure as variaveis de ambiente:**

Crie um arquivo `.env` na raiz com as URLs das APIs:

```env
API_URL=http://<ip-da-maquina>:8001    # URL do Core (Django)
MS_API_URL=http://<ip-da-maquina>:8002 # URL do MS de Coleta
```

> Em dispositivo fisico, use o IP local da maquina na rede (ex.: `http://192.168.1.100:8002`). `localhost` so funciona no emulador.

**4. Inicie o servidor de desenvolvimento:**

```bash
npx expo start
```

**5. Abra o app:**

- **Expo Go (recomendado para desenvolvimento):** escaneie o QR Code exibido no terminal.
- **Emulador Android:** pressione `a` no terminal.
- **Simulador iOS:** pressione `i` no terminal.
- **Web:** pressione `w` (versao limitada; o foco do app e mobile nativo).

### Comandos Uteis

```bash
npx expo start              # Inicia o dev server
npx expo start --android    # Abre diretamente no emulador Android
npx expo start --ios        # Abre diretamente no simulador iOS
npx expo start --tunnel     # Usa tunnel (ngrok) para acesso externo
npm run lint                # Executa ESLint
npm run reset-project       # Reseta para um projeto limpo (remove codigo exemplo)
```

---

## Detalhes de Implementacao

### Sincronizacao Offline

O app foi projetado para funcionar em campo, onde a conectividade e instavel:

1. **Registro local** — cada coleta e salva no SQLite com um `offline_id` unico (UUID) e status `pendente`.
2. **Monitoramento de rede** — `@react-native-community/netinfo` detecta quando o dispositivo fica online.
3. **Sincronizacao em lote** — todas as coletas pendentes sao enviadas de uma vez via `POST /api/sincronizar`. O endpoint e **idempotente**: se uma coleta ja foi sincronizada (mesmo `offline_id`), o servidor ignora e retorna sucesso.
4. **Fila de retry** — se a sincronizacao falhar (erro de rede ou servidor), o app agenda retentativas com backoff exponencial.

### Seguranca

- **JWT armazenado no SecureStore** — tokens de autenticacao ficam no Keychain (iOS) / Keystore (Android), nao no `AsyncStorage`.
- **Refresh automatico** — o interceptor do Axios detecta 401 e tenta renovar o token antes de rejeitar a requisicao.
- **Foto segura** — imagens sao enviadas diretamente ao MinIO com URL pre-assinada (presigned URL), sem passar pelo servidor da API.

### Build de Producao

Para gerar um build nativo para distribuicao (Google Play / App Store), use o EAS Build:

```bash
npx eas build --platform android   # Build Android (AAB/APK)
npx eas build --platform ios       # Build iOS (IPA)
```

---

## Documentacao Adicional

- [Endpoints da API](ENDPOINTS.md) — Referencia dos endpoints consumidos pelo app
- [Requisitos do Backend](backend_requirements.md) — Especificacoes que o MS de Coleta deve atender
- [Expo Documentation](https://docs.expo.dev/)
- [React Native Maps](https://github.com/react-native-maps/react-native-maps)
