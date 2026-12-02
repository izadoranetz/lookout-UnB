# Lookout UnB — versão integrada

Aplicativo de ocorrências universitárias. Mantém a arquitetura Node.js/Express + Expo/React Native, a identidade visual e os módulos de autenticação, administração, estatísticas e notificações da equipe. Base: exportação de `origin/develop` no commit `f75ac1476642c5eb850fb14caa9c1e9a608f6e27`.

## Começar no Windows

Use uma **pasta nova**, sem substituir seu clone Git. Requisitos: Node.js compatível com o Expo SDK 58 e as dependências existentes do projeto (recomendado usar o Node 26 que a equipe já utiliza), npm e internet para instalar dependências. O Expo Go precisa ser compatível com o SDK do projeto.

### Terminal 1 — API

```powershell
cd api
npm install
npm run admin
npm start
```

O comando `npm run admin` é interativo. Informe um e-mail válido (por exemplo, `admin@unb.br`, que já existe na base legada sem senha), defina uma senha forte e pressione Enter na seleção de áreas para um administrador global. Ou informe IDs separados por vírgula para restringir jurisdição. Não há senha padrão nem endpoint público de promoção. Se a conta já tiver senha, o comando mantém a senha existente e apenas configura seu perfil e jurisdição. Execute antes de iniciar o servidor ou com o servidor parado.

A API inicia em `http://localhost:3000`. Verifique `http://localhost:3000/health`. Documentação e teste manual dos endpoints: `http://localhost:3000/api-docs`. No Swagger, obtenha o token pelo `POST /auth/login`, clique em **Authorize** e cole apenas o token.

### Terminal 2 — aplicativo

```powershell
cd app-mobile
npm install
npx expo start --clear
```

**Use `npm install`, não `npm ci` no aplicativo nesta primeira instalação**: foram adicionadas dependências compatíveis com SDK 58 ao `package.json`; o lockfile anterior foi preservado como base e será atualizado pelo npm com as novas resoluções. O ambiente de geração não teve acesso ao npm registry para resolvê-las.

- **Web:** pressione `w` ou acesse `http://localhost:8081`. O mapa usa Leaflet 1.9.4 e tiles OpenStreetMap, com atribuição. Requer internet para o mapa; a lista de ocorrências permanece disponível mesmo sem os tiles.
- **Celular físico:** computador e celular na mesma rede Wi-Fi. Execute `ipconfig` no Windows e use o IPv4 do adaptador Wi-Fi. No navegador do celular teste `http://IP_DO_PC:3000/health` (HTTP, não HTTPS). Permita a porta 3000 no firewall somente na rede privada. Pare o Expo e defina a URL real:

```powershell
$env:EXPO_PUBLIC_API_URL = "http://192.168.1.205:3000" # SUBSTITUA pelo IPv4 atual
npx expo start --lan --clear
```

Abra o QR Code no Expo Go. A URL explícita tem prioridade; sem ela, o aplicativo tenta descobrir o host do Metro e usa o endereço padrão do emulador Android ou localhost. O túnel do Expo não expõe automaticamente a API; use LAN ou um backend HTTPS próprio.

## Fluxo de homologação

1. Crie uma conta comum pela interface. Faça login. Veja o mapa, escolha um campus e filtre por tipo.
2. Registre uma ocorrência utilizando GPS real, dentro de uma área ativa. Escolha tipo e descrição. Anexe foto ou vídeo, se quiser, e confirme o registro. São aceitos JPEG, PNG, WebP, HEIC, MP4 e MOV até 10 MB (reprodução de alguns codecs depende do aparelho).
3. Se estiver fora do campus, o servidor rejeitará a criação. Para testar de outro local, entre com a conta administrativa e cadastre uma área de homologação com a latitude/longitude reais do aparelho e um raio adequado; não simule o GPS no aplicativo.
4. Confira a ocorrência no mapa e em Minhas ocorrências. Abra detalhes, confirme/negue, troque seu voto e acompanhe a ocorrência. Use outra conta para confirmar que as listas pessoais são distintas.
5. Faça logout e entre com a conta administrativa. Menu > Painel administrativo. Altere o status para Em andamento e Resolvida. O mapa deixa de mostrar ocorrências resolvidas, mas o histórico conserva os registros. Admin com jurisdição restrita só gerencia suas áreas.
6. Entre com a conta que acompanha a ocorrência e abra Notificações. Defina preferências de tipos e região para receber novas ocorrências correspondentes. A caixa de notificações consulta a API; a tela principal verifica novas notificações periodicamente.
7. No painel administrativo, gerencie tipos e áreas. O formulário utiliza os tipos ativos e valida a área no servidor. Desativação não apaga o histórico. Abra Estatísticas e Relatório de utilização, filtre por região/período.
8. Exclua uma ocorrência aberta como autor, ou como administrador da jurisdição. Ela sai do mapa, histórico, acompanhamentos e estatísticas. O registro permanece marcado como excluído no armazenamento. Confirme que usuário comum não consegue excluir ocorrência de outro autor ou uma ocorrência própria já em andamento/resolvida.
9. Reinicie o aplicativo e o servidor: confira persistência. Teste logout e expiração do token.

## Armazenamento e autenticação

- `api/src/data/`: dados legados versionados. Na primeira execução, são copiados para `api/data/` (ignorado pelo Git), sem sobrescrever os arquivos já existentes nessa pasta. `DATA_DIR` permite escolher outro diretório, em um arquivo `api/.env` ou variável de ambiente.
- `api/data/configuracoes.json`: fonte central de tipos e áreas após alteração administrativa; usa os arquivos legados se ainda não existir.
- `api/data/usuarios.json`: usuários com scrypt e salt aleatório. Contas legadas sem hash não podem autenticar até receberem uma senha pelo provisionamento. O cadastro público não aceita promoção de perfil.
- `api/data/ocorrencias.json`: registros, votos e exclusão lógica. Anexos binários ficam em `api/data/anexos/`, protegidos por autenticação; o JSON possui metadados.
- `api/data/notifications.json`: acompanhamentos, preferências, tokens e notificações. `eventos.json` armazena acessos e consultas.
- O JWT usa HS256, expira em 8h por padrão e o backend consulta usuário/perfil atual a cada requisição. `JWT_SECRET` pode ser informado em `api/.env`; se ausente, gera um segredo aleatório local em `api/data/.jwt-secret`. Não compartilhe esse arquivo. `JWT_EXPIRES_IN` e `PORT` são opcionais.
- Logout revoga o JWT no servidor quando há conexão e limpa a sessão do aparelho. Sessão nativa armazenada no SecureStore; navegador usa `sessionStorage` (persistência durante a aba, inclusive F5). Tokens expirados retornam ao login.
- O boot migra status, tipoId e área identificável dos registros antigos. Um administrador global pode ver e gerenciar registros antigos que não pertencem a uma área identificável, sem atribuir coordenadas falsas. A estatística usa áreaId quando presente e cálculo geográfico para o legado.
- O servidor usa armazenamento JSON com filas e escrita atômica no processo Node. Execute **uma única instância** sobre o mesmo diretório. Para implantação pública/multi-instância, migre para banco transacional, HTTPS, limitação de tráfego, backups, armazenamento de mídia adequado e política de privacidade. HTTP é apenas para desenvolvimento em rede local confiável.

## Notificações e mapas em builds nativos

Notificações dentro do aplicativo não exigem serviços externos. Para push remoto em segundo plano, Android/Expo Go não oferece suporte desde SDK 53. Configure um projeto EAS com `projectId`, credenciais FCM/APNs e build de desenvolvimento; instale `expo-dev-client` com `npx expo install expo-dev-client`. A opção **Ativar push** solicita permissão, registra o token Expo e usa o serviço de envio já existente. Sem configuração EAS, a caixa de notificações continua funcional; não se inventam credenciais. Um build nativo independente Android/iOS também pode precisar das chaves de mapas do provedor (Expo Go já inclui o módulo react-native-maps). Consulte as documentações da versão do SDK:

- https://docs.expo.dev/versions/v58.0.0/sdk/notifications/
- https://docs.expo.dev/versions/v58.0.0/sdk/map-view/
- https://docs.expo.dev/versions/v58.0.0/sdk/imagepicker/
- https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/
- https://docs.expo.dev/versions/v58.0.0/sdk/securestore/
- https://docs.expo.dev/versions/v58.0.0/sdk/video/

## Testes

API (na pasta `api`):

```powershell
npm run test:smoke
npm run test:fluxo
npm test
npm run lint
```

O smoke test é independente de Express/Jest: valida regras e arquivos reais em pasta temporária. O teste HTTP usa Supertest, JWT e módulos reais, também isolado. Os testes antigos foram preservados e os que pressupunham rotas públicas/GPS falso ou formulário modal foram adaptados aos novos fluxos.

App (na pasta `app-mobile`):

```powershell
npm test -- --runInBand
npm run typecheck
```

## Status da validação desta entrega

- Smoke de domínio e persistência executado com sucesso: 7 subcenários (8 testes contando o agregador).
- Sintaxe JavaScript e TS/TSX verificada por parser/transpilador local.
- Não foi possível instalar dependências de terceiros neste ambiente: resolução DNS do registry.npmjs.org falhou. Portanto, a suíte Jest/Supertest, a checagem de tipos com os módulos reais, Metro/Expo, mapa externo e teste físico de mídia/push **não foram executados nesta entrega**. Os 279 testes aprovados anteriormente correspondem à versão antiga, não são uma garantia desta revisão.
- A integração foi baseada na `develop` fornecida. Branches remotas que não estavam incorporadas nesse ZIP não foram lidas separadamente. Esta versão não altera o repositório Git remoto.
