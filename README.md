# Lookout UnB

Aplicativo mobile para registrar ocorrências, com uma API Node.js/Express e um app Expo/React Native.

## Requisitos

- Node.js 20 ou superior.
- npm.

## Executar a API

Em um terminal, na raiz do repositório:

```bash
cd api
npm install
npm run dev
```

A API ficará disponível na porta `3000`. Para verificar se está funcionando, acesse `http://localhost:3000/health`; a resposta esperada é `{"status":"ok"}`.

### Executar os testes da API

Na pasta `api`, execute:

```bash
npm test
```

Os testes usam Jest e Supertest para validar as rotas HTTP sem iniciar o servidor nem modificar os dados persistidos.

## Executar o app mobile

### Celular físico

Conecte o celular e o computador à mesma rede Wi-Fi. No Windows, execute `ipconfig` e anote o **Endereço IPv4** do computador. Crie o arquivo `app-mobile/.env` com esse endereço:

```env
EXPO_PUBLIC_API_URL=http://{SEU_IPV4}:3000
```

Substitua SEU_IPV4 pelo IPv4 encontrado. Não use `localhost` nem `10.0.2.2` no celular físico. O arquivo `.env` é local e está ignorado pelo Git.

Em outro terminal, na raiz do repositório:

```bash
cd app-mobile
npm install
npx expo start
```

Abra o Expo Go no celular e escaneie o QR code exibido. Para confirmar a conexão com a API, abra `http://{SEU_IPV4}:3000/health` no navegador do celular, substituindo o IP pelo endereço do computador. Se a página não abrir, confira se ambos estão na mesma rede e se o Firewall do Windows permite o acesso do Node.js à rede privada e à porta `3000`.

Para consultar os registros salvos, abra o menu do app e selecione **Histórico de ocorrências**. A lista é carregada da API e mostra tipo, data, descrição e localização, quando disponível.

### Executar os testes do app mobile

Na pasta `app-mobile`, execute:

```bash
npm test
```

Para gerar o relatório de cobertura:

```bash
npm run test:coverage
```

O relatório HTML fica em `app-mobile/coverage/lcov-report/index.html`. Os testes usam mocks para localização, mapa, alertas e chamadas à API.
