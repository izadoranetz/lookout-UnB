import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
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
      <KeyboardAvoidingView
          style={estilos.tela}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <StatusBar style="light" />
        <ScrollView
            contentContainerStyle={estilos.rolagem}
            keyboardShouldPersistTaps="handled"
            bounces={false}
        >
          <View style={estilos.cabecalho}>
            <View style={estilos.logo}>
              <Ionicons name="location-outline" size={30} color={cores.primaria} />
            </View>
            <View style={estilos.marcaGrupo}>
              <Text style={estilos.marca}>Lookout UnB</Text>
              <Text style={estilos.lema}>Ocorrências do campus, no mapa</Text>
            </View>
          </View>

          <View style={estilos.corpo}>
            <View style={estilos.tituloGrupo}>
              <Text style={estilos.titulo}>Entrar</Text>
              <Text style={estilos.subtitulo}>
                Acesse para registrar e acompanhar ocorrências no campus.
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
                  placeholder="voce@unb.br"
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
        </ScrollView>
      </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.superficie,
  },
  rolagem: {
    flexGrow: 1,
  },
  cabecalho: {
    height: 236,
    paddingTop: 76,
    paddingHorizontal: espaco.xl,
    backgroundColor: cores.primaria,
    borderBottomWidth: 6,
    borderBottomColor: cores.verde,
    alignItems: 'flex-start',
    gap: 14,
  },
  logo: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: cores.superficie,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marcaGrupo: {
    gap: 2,
  },
  marca: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
    color: cores.superficie,
  },
  lema: {
    ...tipografia.secundario,
    color: cores.primariaClara,
  },
  corpo: {
    flexGrow: 1,
    paddingTop: espaco.xxl,
    paddingHorizontal: espaco.xl,
    paddingBottom: espaco.xl,
  },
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
    gap: 20,
  },
  camposAposAviso: {
    marginTop: 20,
  },
  botao: {
    marginTop: 28,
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