# Lookout — Atlas + Sentinel V2 / acabamento

Patch cumulativo para o frontend da versão integrada. Inclui o primeiro redesign e o ajuste OpenFreeMap já incorporado nele. Aplique na pasta app-mobile, preservando o backend e os dados locais. Caso tenha modificado arquivos de interface desde a versão anterior, salve essas alterações antes de extrair.

## Instalação (na pasta app-mobile)

```powershell
npx expo install @expo-google-fonts/manrope @expo-google-fonts/space-grotesk
$env:EXPO_PUBLIC_API_URL = "http://localhost:3000"
npx expo start --web --clear
```

O expo-font já consta nas dependências da versão integrada. Os pacotes de fontes devem ser instalados pelo Expo/npm; nenhum arquivo de fonte é incluído no ZIP. O carregamento em runtime atende Android e web. Há fallback para a fonte nativa se o carregamento não concluir. A tipografia das legendas próprias do provedor cartográfico não foi modificada.

## Design

- Space Grotesk em títulos e marca; Manrope no corpo, controles e campos, com pesos distintos.
- Cantos assimétricos (18/7) nas ações; cartões e campos com um canto de assinatura.
- Relevo discreto, borda inferior mais espessa, ícones em cápsulas e feedback de pressão.
- Paleta original e cores semânticas mantidas. Tons mais escuros apenas no acabamento das ações.
- O SKILL.md original não é sobrescrito: fonte e raios foram refinados em função do pedido explícito.

## Validação

Checagem de sintaxe por TypeScript (transpileModule) em 71 arquivos .ts/.tsx do src sem diagnósticos. Não equivale a typecheck com dependências instaladas nem a testes de execução. O Expo, Jest e a renderização visual não foram executados neste ambiente. Verifique login, mapa, formulário, menu e painel administrativo antes de publicar.
