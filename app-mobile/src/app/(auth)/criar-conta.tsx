import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { AvisoTela } from '../../components/AvisoTela';
import { Botao } from '../../components/Botao';
import { Campo } from '../../components/Campo';
import { cadastrar, ErroApi } from '../../api/autenticacaoApi';
import { alturas, cores, espaco, tipografia } from '../../theme';

interface ErrosCadastro {
  nomeUsuario?: string;
  email?: string;
  senha?: string;
  confirmacao?: string;
}

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CriarConta() {
  const router = useRouter();

  const [nomeUsuario, setNomeUsuario] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [carregando, setCarregando] = useState(false);

  // Erros por campo (cliente e API) e aviso geral (conexão ou erro inesperado).
  const [erros, setErros] = useState<ErrosCadastro>({});
  const [erroGeral, setErroGeral] = useState<string | undefined>(undefined);

  // TD01: campos obrigatórios, e-mail válido, senha forte e confirmação igual.
  function validar(): ErrosCadastro {
    const encontrados: ErrosCadastro = {};

    if (!nomeUsuario.trim()) {
      encontrados.nomeUsuario = 'Informe o nome de usuário';
    }

    if (!email.trim()) {
      encontrados.email = 'Informe o e-mail';
    } else if (!EMAIL_VALIDO.test(email.trim())) {
      encontrados.email = 'Informe um e-mail válido';
    }

    if (!senha) {
      encontrados.senha = 'Informe a senha';
    } else if (senha.length < 8 || !/[A-Za-z]/.test(senha) || !/\d/.test(senha)) {
      encontrados.senha =
          'A senha precisa de no mínimo 8 caracteres, com letras e números';
    }

    if (!confirmacao) {
      encontrados.confirmacao = 'Confirme a senha';
    } else if (confirmacao !== senha) {
      encontrados.confirmacao = 'As senhas não conferem';
    }

    return encontrados;
  }

  async function aoCadastrar() {
    if (carregando) {
      return;
    }

    setErroGeral(undefined);

    const errosCliente = validar();
    setErros(errosCliente);
    if (Object.keys(errosCliente).length > 0) {
      return;
    }

    setCarregando(true);
    try {
      await cadastrar({
        nomeUsuario: nomeUsuario.trim(),
        email: email.trim(),
        senha,
      });

      // UC01: confirma o cadastro e abre a tela de login.
      Alert.alert('Conta criada', 'Agora é só entrar com seu e-mail e senha.');
      router.replace('/entrar');
    } catch (erro) {
      if (erro instanceof ErroApi && erro.status === 409) {
        // E-mail ou nome de usuário já utilizado.
        const campo = /usu[aá]rio/i.test(erro.message) ? 'nomeUsuario' : 'email';
        setErros({ [campo]: erro.message });
      } else {
        setErroGeral(
            erro instanceof Error
                ? erro.message
                : 'Não foi possível criar a conta. Tente novamente.',
        );
      }
    } finally {
      setCarregando(false);
    }
  }

  return (
      <KeyboardAvoidingView
          style={estilos.tela}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <StatusBar style="dark" />
        <ScrollView
            contentContainerStyle={estilos.rolagem}
            keyboardShouldPersistTaps="handled"
            bounces={false}
        >
          <Pressable
              accessibilityRole="button"
              accessibilityLabel="Voltar"
              onPress={() => router.back()}
              style={estilos.voltar}
          >
            <Ionicons name="arrow-back" size={24} color={cores.texto} />
          </Pressable>

          <View style={estilos.tituloGrupo}>
            <Text style={estilos.titulo}>Criar conta</Text>
            <Text style={estilos.subtitulo}>Leva menos de um minuto.</Text>
          </View>

          {erroGeral ? (
              <View style={estilos.aviso}>
                <AvisoTela mensagem={erroGeral} />
              </View>
          ) : null}

          <View style={estilos.campos}>
            <Campo
                rotulo="Nome de usuário"
                value={nomeUsuario}
                onChangeText={setNomeUsuario}
                erro={erros.nomeUsuario}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                textContentType="username"
                returnKeyType="next"
            />
            <Campo
                rotulo="E-mail"
                value={email}
                onChangeText={setEmail}
                erro={erros.email}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
            />
            <Campo
                rotulo="Senha"
                value={senha}
                onChangeText={setSenha}
                erro={erros.senha}
                dica="Mínimo de 8 caracteres, com letras e números"
                senha
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="next"
            />
            <Campo
                rotulo="Confirmar senha"
                placeholder="Repita a senha"
                value={confirmacao}
                onChangeText={setConfirmacao}
                erro={erros.confirmacao}
                senha
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={aoCadastrar}
            />
          </View>

          <View style={estilos.botao}>
            <Botao
                titulo="Criar conta"
                onPress={aoCadastrar}
                carregando={carregando}
            />
          </View>

          <View style={estilos.espaco} />

          <View style={estilos.rodape}>
            <Link href="/entrar" asChild>
              <Pressable accessibilityRole="link" style={estilos.link}>
                <Text style={estilos.linkTexto}>Já tenho conta</Text>
              </Pressable>
            </Link>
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
    paddingTop: 56,
    paddingHorizontal: espaco.xl,
    paddingBottom: espaco.xl,
  },
  voltar: {
    marginLeft: -10,
    width: alturas.alvoToque,
    height: alturas.alvoToque,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tituloGrupo: {
    marginTop: espaco.md,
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
    marginTop: espaco.xl,
    gap: espaco.lg,
  },
  botao: {
    marginTop: espaco.xl,
  },
  espaco: {
    flexGrow: 1,
    minHeight: espaco.xl,
  },
  rodape: {
    alignItems: 'center',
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