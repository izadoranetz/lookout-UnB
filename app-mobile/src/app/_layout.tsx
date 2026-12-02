/* //_layout.tsx somente do front das telas de login e cadastro, a ideia é liberar ele quando a tela de login direcionar
import { Stack } from 'expo-router';


// TODO: virá do contexto de sessão quando o login funcionar.
// false = o app abre na tela de login. true = abre o mapa.
const estaLogado = false;

export default function RootLayout() {
  return (
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={estaLogado} redirectTo="/entrar">
          <Stack.Screen name="index" />
          <Stack.Screen name="notificacoes" />
        </Stack.Protected>

        <Stack.Protected guard={!estaLogado} redirectTo="/">
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>
  );
}


import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
*/
import { Stack } from 'expo-router';
import { SessaoProvider, useSessao } from '../contexts/SessaoContext';

function Rotas() {
  const { estaLogado } = useSessao();

  return (
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={estaLogado} redirectTo="/entrar">
          <Stack.Screen name="index" />
          <Stack.Screen name="notificacoes" />
          <Stack.Screen name="admin" />
            <Stack.Screen name="minha-conta" />
        </Stack.Protected>

        <Stack.Protected guard={!estaLogado} redirectTo="/">
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>
  );
}

export default function RootLayout() {
  return (
      <SessaoProvider>
        <Rotas />
      </SessaoProvider>
  );
}
