# Requisitos do Backend - Coleta Premiada
Este documento lista as entidades, fluxos e informações que o aplicativo precisa consumir e enviar para o backend, baseado no frontend estático/mockado.
## Entidades Principais
### 1. Usuário (Coletor) / Autenticação
- **ID** do usuário
- **Nome** (ex: "Roberto")
- **Email** / Credenciais
- **Foto de perfil** (URL da imagem)
- **Rotas atribuídas** a esse coletor
- *Endpoints sugeridos:*
  - `POST /auth/login` (Autenticação)
  - `GET /me` (Perfil do usuário logado)
### 2. Rotas e Paradas (Hoje / Home)
Para exibir o progresso diário e o mapa.
- **Rota Atual** (ex: "ROTA R-12 VILA NOVA")
- **Progresso de Conclusão** (ex: 200 de 320 imoveis visitados)
- **Lista de Paradas (Endereços)** 
  - Status da parada: Coletado, Pendente, Falhou.
*Endpoints sugeridos:*
  - `GET /rotas/hoje` (Retorna a rota do dia e o progresso)
  - `GET /rotas/:id/paradas` (Lista de endereços ou sequência)
### 3. Imóveis (Identificar Imóvel) - Recebe via messageria (rabbitMQ) de um projeto core
O usuário deve pesquisar um imóvel pelo Número (do IPTU), QR Code ou Endereço. O app precisa das seguintes informações do imóvel:
- **ID do Imóvel**
- **Número do Imóvel/IPTU** (ex: "12.345.678")
- **Endereço Completo** (Rua, Número, Bairro - ex: "Rua das Flores, 168", "Bairro Vila Nova")
- **Nome do Morador** (ex: "José S.")
- **Elegibilidade** (se "Pode participar" ou não)
- **Última Coleta** (Data e Quantidade em Kg - ex: "14/04 - 4,1 kg")
### 4. Coletas e Pesagens (Fluxo de Coletar)
Essa é a funcionalidade principal (Identificar -> Pesar -> Foto -> Confirmar).
A estrutura de uma coleta submetida será:
- **ID do Coletor**
- **ID do Imóvel**
- **Materiais Coletados**: Array ou objeto com os pesos por categoria (ex: Papel, Plástico, Vidro, Metal, Orgânico).
- **Foto da Coleta** (Opcional - link ou arquivo binário/multipart).
- **Pontos Gerados** (Cálculo de pontos ou eco-moedas, que o backend pode calcular com base no peso e tipo de material).
- **Data e Hora**
- **Localização (Lat/Lng)** (opcional para rastreabilidade)
*Endpoints sugeridos:*
  - `POST /coletas` (Salvar a coleta registrada. Deve aceitar material, foto, pesos e gerar pontos).
### 5. Histórico e Sincronização
- **Histórico de Coletas Realizadas** (lista com Material, Endereço, Peso, Data/Hora).
- **Detalhes de uma Coleta Específica** (ex: Detalhe da coleta "#A8F2-0142").
- **Fila de Sincronização** (Se o app funcionar offline, precisará do endpoint `POST /sincronizar` recebendo lote de coletas `[ {coleta1}, {coleta2} ]`).
*Endpoints sugeridos:*
  - `GET /coletas/historico?data=YYYY-MM-DD` (Lista do histórico)
  - `GET /coletas/:id` (Detalhe de uma coleta, mostrando foto associada)
  - `POST /sincronizar` (Envio em massa das coletas armazenadas offline)
---