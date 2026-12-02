import * as SecureStore from 'expo-secure-store';
export const ler = (chave: string) => SecureStore.getItemAsync(chave);
export const gravar = (chave: string, valor: string) => SecureStore.setItemAsync(chave, valor);
export const remover = (chave: string) => SecureStore.deleteItemAsync(chave);
