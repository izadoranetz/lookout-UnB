import { Text } from '../../components/Tipografia';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Link } from 'expo-router';
import { MolduraAutenticacao } from '../../components/MolduraAutenticacao';
import { AvisoTela } from '../../components/AvisoTela';
import { Botao } from '../../components/Botao';
import { Campo } from '../../components/Campo';
import { useSessao } from '../../contexts/SessaoContext';
import { login } from '../../api/autenticacaoApi';
import { alturas, cores, espaco, tipografia } from '../../theme';

// Protótipos: M1-Login e M1-LoginErro (UC02).
export default function Entrar() {
  const { entrar } = useSessao();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);

  // Aviso no topo do formulário: credenciais inválidas (401) ou erro de conexão.
  const [erroGeral, setErroGeral] = useState<string | undefined>(undefined);

  async function aoEntrar() {
    if (carregando) {
      return;
    }

    setErroGeral(undefined);

    if (!email.trim() || !senha) {
      setErroGeral('Informe e-mail e senha para entrar.');
      return;
    }

    setCarregando(true);
    try {
      const { token, usuario } = await login(email.trim(), senha);
      // O redirecionamento para o mapa é feito pelo Stack.Protected do layout raiz.
      entrar(token, usuario);
    } catch (erro) {
      setErroGeral(
          erro instanceof Error
              ? erro.message
              : 'Não foi possível entrar. Tente novamente.',
      );
      setCarregando(false);
    }
  }

  return (
      <MolduraAutenticacao>
          <View style={estilos.corpo}>
            <View style={estilos.tituloGrupo}>
              <Text style={estilos.titulo}>Entrar</Text>
              <Text style={estilos.subtitulo}>
                Acesse para registrar e acompanhar ocorrências na sua região.
              </Text>
            </View>

            {erroGeral ? (
                <View style={estilos.aviso}>
                  <AvisoTela mensagem={erroGeral} />
                </View>
            ) : null}

            <View style={[estilos.campos, erroGeral ? estilos.camposAposAviso : null]}>
              <Campo
                  rotulo="E-mail"
                  placeholder="voce@email.com"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  textContentType="emailAddress"
                  returnKeyType="next"
              />
              <Campo
                  rotulo="Senha"
                  placeholder="Sua senha"
                  value={senha}
                  onChangeText={setSenha}
                  senha
                  autoCapitalize="none"
                  autoComplete="password"
                  textContentType="password"
                  returnKeyType="done"
                  onSubmitEditing={aoEntrar}
              />
            </View>

            <View style={estilos.botao}>
              <Botao titulo="Entrar" onPress={aoEntrar} carregando={carregando} />
            </View>

            <View style={estilos.espaco} />

            <View style={estilos.rodape}>
              <Text style={estilos.rodapeTexto}>Ainda não tem conta?</Text>
              <Link href="/criar-conta" asChild>
                <Pressable accessibilityRole="link" style={estilos.link}>
                  <Text style={estilos.linkTexto}>Criar conta</Text>
                </Pressable>
              </Link>
            </View>
          </View>
      </MolduraAutenticacao>
  );
}

const estilos = StyleSheet.create({
  corpo: { gap: espaco.sm },
  tituloGrupo: {
    gap: espaco.sm,
  },
  titulo: {
    ...tipografia.tituloTela,
    color: cores.texto,
  },
  subtitulo: {
    ...tipografia.corpo,
    color: cores.textoSecundario,
  },
  aviso: {
    marginTop: espaco.lg,
  },
  campos: {
    marginTop: espaco.xxl,
    gap: espaco.lg,
  },
  camposAposAviso: {
    marginTop: espaco.lg,
  },
  botao: {
    marginTop: espaco.xl,
  },
  espaco: {
    flexGrow: 1,
    minHeight: espaco.xl,
  },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espaco.xs,
  },
  rodapeTexto: {
    fontSize: 15,
    lineHeight: 22,
    color: cores.textoSecundario,
  },
  link: {
    minHeight: alturas.alvoToque,
    justifyContent: 'center',
  },
  linkTexto: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
    color: cores.primaria,
  },
});