# Nota da versão integrada

A configuração de sessão e a execução do módulo agora são descritas no [README principal](../../../../README.md). Os exemplos históricos abaixo continuam úteis para a arquitetura do módulo, mas não devem ser usados como instrução para autenticação simulada em produção.


# Módulo Administrativo — Lookout UnB

## 1. Objetivo

O módulo administrativo implementa as funcionalidades
relacionadas às histórias de usuário US8 e US13.

- US8: gerenciamento administrativo de ocorrências.
- US13: gerenciamento de tipos de ocorrências e áreas
  de atuação.

O módulo utiliza uma arquitetura modular, separando
as regras de negócio, persistência, rotas HTTP e
interfaces do aplicativo.

## 2. US8 — Gerenciamento de ocorrências

O painel administrativo permite:

- Consultar ocorrências pertencentes à jurisdição
  do administrador.
- Visualizar contadores por status.
- Filtrar ocorrências por status.
- Alterar o status das ocorrências.
- Confirmar alterações antes de executá-las.
- Acionar o serviço de notificações após alterações.

### 2.1. Transições de status

| Status atual | Novo status | Permitido |
|---|---|---|
| Aberta | Em andamento | Sim |
| Aberta | Resolvida | Sim |
| Em andamento | Resolvida | Sim |
| Em andamento | Aberta | Não |
| Resolvida | Aberta | Não |
| Resolvida | Em andamento | Não |

Solicitações para manter o status atual não provocam
nova alteração nem envio de notificações.

O servidor registra a data e a hora das alterações.

### 2.2. Endpoints

| Método | Rota | Finalidade |
|---|---|---|
| GET | /admin/dashboard | Consultar painel |
| PATCH | /admin/ocorrencias/:id/status | Alterar status |

O endpoint do dashboard aceita o parâmetro opcional
status, com os seguintes valores:

- aberta
- em_andamento
- resolvido

Os contadores representam todas as ocorrências
disponíveis na jurisdição do administrador,
independentemente do filtro aplicado à listagem.

Exemplo de resposta:

```json
{
  "contagem": {
    "aberta": 1,
    "em_andamento": 0,
    "resolvido": 0
  },
  "ocorrencias": [
    {
      "id": "oc-1",
      "tipo": "Infraestrutura",
      "descricao": "Buraco na calçada",
      "status": "aberta",
      "areaId": "area-1"
    }
  ]
}
```

Exemplo de corpo da requisição de alteração:

```json
{
  "status": "resolvido"
}
```

## 3. US13 — Gerenciamento de tipos e áreas

### 3.1. Tipos de ocorrências

O administrador pode:

- Consultar os tipos cadastrados.
- Cadastrar novos tipos.
- Editar tipos ativos pela interface.
- Desativar tipos existentes.

A desativação é lógica, preservando os registros
necessários para o histórico das ocorrências.

Estrutura:

```json
{
  "id": "tipo-1",
  "nome": "Infraestrutura",
  "ativo": true
}
```

### 3.2. Áreas de atuação

O administrador pode:

- Consultar as áreas cadastradas.
- Cadastrar novas áreas.
- Editar áreas ativas pela interface.
- Remover áreas logicamente.

As áreas são representadas por coordenadas centrais
e um raio em metros.

Estrutura:

```json
{
  "id": "area-1",
  "nome": "Campus Darcy Ribeiro",
  "latitude": -15.763,
  "longitude": -47.870,
  "raioMetros": 1000,
  "ativo": true
}
```

### 3.3. Validações

- Nomes não podem ser vazios.
- Nomes duplicados não são permitidos.
- Latitude deve estar entre -90 e 90.
- Longitude deve estar entre -180 e 180.
- O raio deve ser maior que zero.
- Coordenadas devem ser números finitos.
- Apenas áreas ativas participam da validação
  de localização de novas ocorrências.

O frontend aceita coordenadas decimais com vírgula
ou ponto e realiza validações preliminares.

O backend permanece responsável pela validação
definitiva dos dados.

### 3.4. Endpoints

| Método | Rota | Finalidade |
|---|---|---|
| GET | /admin/tipos | Listar tipos |
| POST | /admin/tipos | Cadastrar tipo |
| PATCH | /admin/tipos/:id | Editar tipo |
| DELETE | /admin/tipos/:id | Desativar tipo |
| GET | /admin/areas | Listar áreas |
| POST | /admin/areas | Cadastrar área |
| PATCH | /admin/areas/:id | Editar área |
| DELETE | /admin/areas/:id | Remover área |

## 4. Autenticação e autorização

Todas as rotas administrativas dependem de um
middleware de autenticação.

O middleware deve disponibilizar em req.user
um usuário autenticado com a seguinte estrutura:

```json
{
  "id": "admin-1",
  "perfil": "administrador",
  "areasIds": ["area-1"]
}
```

O perfil administrativo é obrigatório para acessar
as funcionalidades do módulo.

As áreas associadas ao administrador determinam
sua jurisdição no gerenciamento de ocorrências.

O frontend encaminha o token de autenticação pelo
cabeçalho Authorization, utilizando o padrão Bearer.

A autenticação simulada utilizada nos testes não
faz parte da implementação de produção.

## 5. Tratamento de erros

| Código HTTP | Significado |
|---|---|
| 200 | Operação realizada com sucesso |
| 201 | Registro criado |
| 400 | Dados inválidos |
| 401 | Usuário não autenticado |
| 403 | Acesso não autorizado |
| 404 | Registro não encontrado |
| 409 | Conflito com regra de negócio |
| 500 | Erro interno do servidor |

As rotas administrativas retornam mensagens de erro
no formato:

```json
{
  "erro": "Descrição do erro"
}
```

O frontend apresenta mensagens de erro e permite
nova tentativa quando aplicável.

## 6. Estrutura do backend

```text
api/src/modules/admin/
├── adminModule.js
├── ocorrenciasAdmin.js
├── configuracoesAdmin.js
├── configuracoesModule.js
├── configuracoesRepository.js
├── routes.js
├── routesConfiguracoes.js
└── tests/
```

### Responsabilidades

- adminModule.js: composição do módulo administrativo.
- ocorrenciasAdmin.js: regras de gerenciamento de
  ocorrências.
- configuracoesAdmin.js: regras de gerenciamento
  de tipos e áreas.
- configuracoesModule.js: composição do módulo de
  configurações.
- configuracoesRepository.js: persistência em JSON.
- routes.js: endpoints da US8.
- routesConfiguracoes.js: endpoints da US13.

## 7. Estrutura do frontend

```text
app-mobile/
├── src/
│   ├── api/
│   │   ├── admin.ts
│   │   ├── configuracoesAdmin.ts
│   │   └── url.ts
│   ├── components/admin/
│   │   ├── PainelAdministrativo.tsx
│   │   ├── TelaAdministrativa.tsx
│   │   ├── TelaPainelAdmin.tsx
│   │   ├── GerenciarTipos.tsx
│   │   ├── GerenciarAreas.tsx
│   │   ├── TelaConfiguracoesAdmin.tsx
│   │   └── estilosConfiguracoes.ts
│   ├── hooks/admin/
│   │   ├── usePainelAdmin.ts
│   │   └── useConfiguracoesAdmin.ts
│   └── theme/
└── __tests__/admin/
```

Os componentes visuais recebem os dados e callbacks
dos hooks administrativos.

Os hooks controlam o carregamento, os filtros,
as operações de cadastro e edição e o tratamento
dos erros.

Os clientes HTTP realizam a comunicação com o backend.

O endereço da API pode ser configurado pela variável
de ambiente EXPO_PUBLIC_API_URL.

## 8. Persistência

Os tipos de ocorrências e as áreas de atuação são
armazenados em arquivo JSON.

O repositório de configurações utiliza operações
serializadas de atualização e gravação por arquivo
temporário, reduzindo o risco de perda de dados
em operações concorrentes no mesmo processo.

As ocorrências devem continuar utilizando a base
compartilhada pelo módulo de ocorrências.

O módulo administrativo não deve manter uma segunda
base independente de ocorrências.

## 9. Contratos de integração

### 9.1. Módulo de ocorrências

O repositório compartilhado deve disponibilizar:

- listar()
- atualizar(id, transformar)

A função atualizar deve executar a transformação
e persistir a alteração sob a mesma trava de escrita.

A transformação retorna:

```json
{
  "alterada": true,
  "ocorrencia": {}
}
```

As ocorrências precisam disponibilizar os campos:

- id
- tipo
- descricao
- status
- areaId

O status inicial das novas ocorrências deve ser
aberta.

Registros antigos precisam de uma estratégia de
migração para os novos campos.

O cadastro de ocorrências deve utilizar os serviços
de configurações administrativas:

- listarTiposAtivos()
- validarLocalizacao(latitude, longitude)

A lista fixa de tipos deverá ser substituída pelos
tipos ativos cadastrados.

A localização deverá pertencer a uma área ativa.

A estratégia de inicialização dos tipos existentes,
das áreas e de associação dos registros históricos
deve ser definida durante a integração.

### 9.2. Módulo de notificações

A função de notificação recebe um objeto contendo:

```json
{
  "id": "oc-1",
  "type": "Infraestrutura",
  "status": "resolvido"
}
```

A notificação é acionada após a persistência de uma
alteração efetiva de status.

Em caso de falha na notificação, a alteração de
status permanece registrada e a falha é reportada.

A adaptação desse contrato ao serviço de notificações
real ainda precisa ser validada.

### 9.3. Composição do servidor

O módulo administrativo é disponibilizado por meio
da função criarModuloAdmin.

Exemplo conceitual de integração:

```javascript
const { criarModuloAdmin } =
  require("./modules/admin/adminModule");

const moduloAdmin = criarModuloAdmin({
  repositorioOcorrencias,
  autenticar,
  notificar,
});

app.use("/admin", moduloAdmin.router);
```

As dependências devem corresponder às implementações
reais dos módulos do sistema.

O exemplo não constitui um servidor executável
independente.

### 9.4. Navegação no aplicativo

As interfaces administrativas foram preparadas para
receber o token da sessão autenticada.

Rotas previstas:

- /admin
- /admin/tipos-areas

A navegação definitiva deverá utilizar o Expo Router
e a sessão disponibilizada pelo módulo de login.

O acesso deve ser restrito a administradores,
mantendo a autorização também no backend.

## 10. Testes automatizados

O desenvolvimento segue a metodologia TDD:

1. RED: criação de testes que falham.
2. GREEN: implementação das funcionalidades.
3. REFACTOR: melhoria da organização do código,
   preservando os comportamentos testados.

Ferramentas utilizadas:

- Jest
- Supertest
- React Native Testing Library
- Jest Expo
- ESLint no backend

### Backend

Na pasta api:

```bash
npm test -- --runInBand
npm run lint
```

### Frontend

Na pasta app-mobile:

```bash
npm test -- --runInBand
```

Os testes abrangem regras de negócio, autorização,
endpoints, persistência, clientes HTTP, hooks,
interfaces e composição do módulo administrativo.

## 11. Pendências de integração

- Conectar as rotas administrativas ao servidor
  principal.
- Integrar o repositório compartilhado de ocorrências.
- Inicializar os tipos e áreas necessários.
- Definir a migração dos registros existentes.
- Integrar a autenticação real.
- Integrar o serviço real de notificações.
- Configurar as rotas administrativas no aplicativo.
- Verificar a aderência aos componentes compartilhados
  e aos protótipos.
- Realizar testes integrados e homologação final.

As funcionalidades administrativas foram desenvolvidas
e testadas isoladamente. A homologação completa
depende da integração com os demais módulos.
