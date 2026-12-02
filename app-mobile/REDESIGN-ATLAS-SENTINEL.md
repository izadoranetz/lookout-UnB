# Lookout — Atlas + Sentinel

Redesign incremental da versão `feat/versao-integrada`, tomando como base `Lookout_UnB_Integrado.zip` e a correção `Lookout_UnB_Mapa_OpenFreeMap.zip`.

## Aplicação

1. Na raiz do repositório, confirme a branch de origem e o estado de trabalho (`git branch --show-current`, `git status --short`). Preserve alterações locais que ainda não estejam versionadas.
2. A partir da versão integrada, crie `feat/redesign-ui`.
3. Pare o Expo. Extraia este ZIP dentro de `app-mobile`, com substituição dos arquivos correspondentes. Não extraia sobre a raiz do repositório.
4. Inicie a API como antes; no frontend, configure `EXPO_PUBLIC_API_URL` para o mesmo endereço utilizado anteriormente e execute `npx expo start --web --clear`.
5. Confira `git status --short` e teste os fluxos antes de publicar. Nenhum arquivo de backend, banco JSON, `.env`, pacote ou lockfile faz parte deste patch.

## Design system

- `src/theme/tokens.ts` é a fonte comum de cores, tipografia, espaçamento, medidas, raios, elevação e estados. `theme/index.ts` e `theme/admin.ts` preservam as exportações esperadas pelos módulos.
- Azul #003070 para a marca e ações principais; verde #007008 para sucesso/resolução; vermelho #C62828 para perigo; indicadores de status seguem o SKILL.md. Tons complementares são destinados à arte cartográfica.
- `components/fluxos/UI.tsx`: marca, cabeçalho claro, botões, controles de filtro, ícones, cartões, status com ponto e texto, feedback, campos com foco e confirmações.
- `MolduraAutenticacao.tsx`: arte cartográfica vetorial original; composição editorial em duas colunas no desktop e cabeçalho compacto no mobile. Mantém o login e cadastro reais.
- `index.tsx`: mapa como área principal, navegação persistente em desktop largo, filtros e painel de ocorrências recolhível; drawer e alternância mapa/lista no mobile.
- Mapa web: OpenFreeMap/MapLibre preservados, inclusive eventos, geometria, atribuição e protocolo do iframe; marcadores estilizados por tipo e status. Android conserva o componente de mapas existente e cores semânticas de status.
- Administração: painel Sentinel com distribuição de status baseada nos dados reais, filtros, ações de gerenciamento e relatório, linhas de ocorrências adaptadas à largura. Permissões não foram alteradas.
- Formulário de registro: composição em duas colunas no desktop, coluna única no mobile. A localização obrigatória e o anexo opcional continuam como antes.
- Histórico, acompanhadas, detalhes, notificações, preferências, perfil, configurações, estatísticas e relatório herdam a identidade comum; suas ações existentes foram preservadas.
- `FocoWeb.web.tsx`: realce de foco visível e hover; implementação nativa sem efeito.

## Validação executada

- Transpilação sintática de todos os arquivos TS/TSX de `src` usando TypeScript local; script embutido no mapa verificado com `node --check`.
- Smoke test original de domínio da API: sete cenários funcionais aprovados (cadastro, geolocalização, anexos, histórico, votos, jurisdição, notificações, estatísticas, exclusão lógica e sessões).
- Comparação com o ZIP integrado e patch OpenFreeMap: nenhum arquivo de API, serviço, contexto de sessão, hook de negócio, dependência ou lockfile alterado no pacote.
- Limitação: acesso ao registro npm falhou com EAI_AGAIN. Não houve instalação de dependências, typecheck completo, Jest ou execução visual de Expo/Android neste ambiente. Os testes de interface existentes continuam no projeto e devem ser executados localmente. Não houve auditoria WCAG completa.
- O patch não adiciona recursos de negócio, agrupamento de marcadores ou bottom sheet com gestos; no mobile mantém a alternância de mapa/lista. Ajustes visuais finos dependem da homologação em navegador e Android.
