import { Stack } from 'expo-router';
import { cores } from '../../theme';

export default function LayoutAuth() {
    return (
        <Stack
            screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: cores.superficie },
            }}
        >
            <Stack.Screen name="entrar" />
            <Stack.Screen name="criar-conta" />
        </Stack>
    );
}
