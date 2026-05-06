import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/constants/theme';
import { Btn } from '@/components/ui/Btn';

export default function LoginScreen() {
  const router = useRouter();

  return (
    <View style={s.screen}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.body}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ marginBottom: 12 }}>
          <Text style={s.appTitle}>Coleta{'\n'}Premiada</Text>
          <Text style={s.appSub}>Aplicativo do Coletor</Text>
        </View>

        <View style={s.field}>
          <Text style={s.fieldLabel}>Sua matrícula</Text>
          <View style={s.input}>
            <Text style={s.placeholder}>Digite o número</Text>
          </View>
        </View>

        <View style={s.field}>
          <Text style={s.fieldLabel}>Sua senha</Text>
          <View style={[s.input, s.inputFocus]}>
            <Text style={s.inputValue}>••••••</Text>
            <Text style={[s.placeholder, { marginLeft: 'auto' }]}>👁 mostrar</Text>
          </View>
        </View>

        <View style={s.rowBetween}>
          <Text style={s.muted}>☐ Continuar conectado</Text>
          <Text style={[s.muted, { textDecorationLine: 'underline' }]}>Esqueci a senha</Text>
        </View>

        <Btn variant="primary" style={{ marginTop: 10 }} onPress={() => router.replace('/(tabs)')}>
          Entrar
        </Btn>

        <Text style={[s.muted, { textAlign: 'center', marginTop: 'auto', paddingTop: 24 }]}>
          Prefeitura · Meio Ambiente
        </Text>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  body: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 28,
    gap: 18,
  },
  appTitle: {
    fontWeight: '700',
    fontSize: 30,
    lineHeight: 33,
    color: colors.ink,
  },
  appSub: {
    fontSize: 13,
    color: colors.ink3,
    marginTop: 8,
  },
  field: {
    gap: 4,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink2,
  },
  input: {
    borderWidth: 1.8,
    borderColor: colors.ink,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 14,
    backgroundColor: colors.paper,
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputFocus: {
    borderWidth: 2.5,
    shadowColor: colors.accent,
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
  },
  inputValue: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.ink2,
  },
  placeholder: {
    fontSize: 16,
    color: colors.inkSoft,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: -4,
  },
  muted: {
    fontSize: 13,
    color: colors.ink3,
  },
});
