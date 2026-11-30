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
import { Link, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Botao } from '../../components/Botao';
import { Campo } from '../../components/Campo';
import { alturas, cores, espaco, tipografia } from '../../theme';

interface ErrosCadastro {
  nomeUsuario?: string;
  email?: string;
  senha?: string;
  confirmacao?: string;
}

export default function CriarConta() {
  const router = useRouter();

  const [nomeUsuario, setNomeUsuario] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');

  // TODO (funcionalidade): preencher com os erros do cliente e da API, por
  // exemplo { email: 'Este e-mail já está em uso' } quando a API devolver 409.
  const [erros] = useState<ErrosCadastro>({});

  function aoCadastrar() {
    // TODO (T08/T09): validar (e-mail, senha com 8+ caracteres, letras e números,
    // confirmação igual) e chamar o serviço de cadastro.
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
          <Botao titulo="Criar conta" onPress={aoCadastrar} />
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
