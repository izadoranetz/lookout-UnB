import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useSessao } from '../contexts/SessaoContext';
import { alturas, cores, espaco, raio } from '../theme';

// Fundo cinza claro da tela, como no protótipo.
const FUNDO_TELA = '#F4F6F8';

// Protótipo: "Minha conta" (info do usuário).
export default function MinhaConta() {
    const router = useRouter();
    const { usuario, sair } = useSessao();

    // Sem sessão não há o que mostrar (o layout raiz leva ao login).
    if (!usuario) {
        return null;
    }

    const inicial = usuario.nomeUsuario.trim().charAt(0).toUpperCase() || '?';

    return (
        <View style={estilos.tela}>
            <StatusBar style="dark" />

            <View style={estilos.cabecalho}>
                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Voltar"
                    onPress={() => router.back()}
                    style={estilos.voltar}
                >
                    <Ionicons name="arrow-back" size={24} color={cores.texto} />
                </Pressable>
                <Text style={estilos.tituloCabecalho} accessibilityRole="header">
                    Minha conta
                </Text>
            </View>

            <View style={estilos.perfil}>
                <View style={estilos.avatar} accessibilityElementsHidden>
                    <Text style={estilos.avatarTexto}>{inicial}</Text>
                </View>
                <Text style={estilos.nome}>{usuario.nomeUsuario}</Text>
                <Text style={estilos.email}>{usuario.email}</Text>
            </View>

            <View style={estilos.cartao}>
                <View style={estilos.linha}>
                    <Text style={estilos.rotulo}>Nome de usuário</Text>
                    <Text style={estilos.valor}>{usuario.nomeUsuario}</Text>
                </View>
                <View style={estilos.divisor} />
                <View style={estilos.linha}>
                    <Text style={estilos.rotulo}>E-mail</Text>
                    <Text style={estilos.valor}>{usuario.email}</Text>
                </View>
            </View>

            <View style={estilos.espaco} />

            <Pressable
                accessibilityRole="button"
                accessibilityLabel="Sair da conta"
                onPress={sair}
                style={({ pressed }) => [
                    estilos.botaoSair,
                    pressed ? estilos.botaoSairPressionado : null,
                ]}
            >
                <Ionicons name="log-out-outline" size={20} color={cores.perigo} />
                <Text style={estilos.botaoSairTexto}>Sair</Text>
            </Pressable>
        </View>
    );
}

const estilos = StyleSheet.create({
    tela: {
        flex: 1,
        backgroundColor: FUNDO_TELA,
        paddingTop: 56,
        paddingHorizontal: espaco.xl,
        paddingBottom: espaco.xl,
    },
    cabecalho: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: espaco.sm,
    },
    voltar: {
        marginLeft: -10,
        width: alturas.alvoToque,
        height: alturas.alvoToque,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tituloCabecalho: {
        fontSize: 17,
        lineHeight: 24,
        fontWeight: '600',
        color: cores.texto,
    },
    perfil: {
        marginTop: espaco.xl,
        alignItems: 'center',
        gap: espaco.xs,
    },
    avatar: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: cores.primariaClara,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: espaco.sm,
    },
    avatarTexto: {
        fontSize: 28,
        fontWeight: '700',
        color: cores.primaria,
    },
    nome: {
        fontSize: 18,
        lineHeight: 24,
        fontWeight: '700',
        color: cores.texto,
    },
    email: {
        fontSize: 14,
        lineHeight: 20,
        color: cores.primaria,
    },
    cartao: {
        marginTop: espaco.xl,
        backgroundColor: cores.superficie,
        borderWidth: 1,
        borderColor: cores.borda,
        borderRadius: raio.campo,
    },
    linha: {
        paddingVertical: 12,
        paddingHorizontal: espaco.lg,
        gap: 2,
    },
    divisor: {
        height: 1,
        backgroundColor: cores.borda,
    },
    rotulo: {
        fontSize: 12,
        lineHeight: 16,
        color: cores.textoSecundario,
    },
    valor: {
        fontSize: 16,
        lineHeight: 22,
        color: cores.texto,
    },
    espaco: {
        flexGrow: 1,
        minHeight: espaco.xl,
    },
    botaoSair: {
        height: alturas.controle,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: espaco.sm,
        borderWidth: 1.5,
        borderColor: cores.perigoBorda,
        borderRadius: raio.campo,
        backgroundColor: cores.superficie,
    },
    botaoSairPressionado: {
        opacity: 0.85,
    },
    botaoSairTexto: {
        fontSize: 16,
        fontWeight: '600',
        color: cores.perigo,
    },
});