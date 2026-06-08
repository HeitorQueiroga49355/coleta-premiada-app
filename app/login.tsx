import { useState, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TextInput, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';

export default function LoginScreen() {
  const { login } = useAuth();

  const [matricula, setMatricula] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const senhaRef = useRef<TextInput>(null);

  const handleLogin = async () => {
    if (!matricula.trim() || !senha) {
      setErro('Preencha a matrícula e a senha.');
      return;
    }
    setErro(null);
    setLoading(true);
    try {
      await login(matricula.trim(), senha);
      // AuthGuard redireciona automaticamente após token ser definido
    } catch (e: unknown) {
      setErro(e instanceof Error ? e.message : 'Erro ao entrar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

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
          <TextInput
            style={s.input}
            value={matricula}
            onChangeText={v => { setMatricula(v); setErro(null); }}
            placeholder="Digite o número"
            placeholderTextColor={colors.inkSoft}
            keyboardType="numeric"
            autoCapitalize="none"
            returnKeyType="next"
            onSubmitEditing={() => senhaRef.current?.focus()}
            editable={!loading}
          />
        </View>

        <View style={s.field}>
          <Text style={s.fieldLabel}>Sua senha</Text>
          <View style={[s.input, s.inputRow, !!erro && s.inputErro]}>
            <TextInput
              ref={senhaRef}
              style={s.inputInner}
              value={senha}
              onChangeText={v => { setSenha(v); setErro(null); }}
              placeholder="Digite sua senha"
              placeholderTextColor={colors.inkSoft}
              secureTextEntry={!mostrarSenha}
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              editable={!loading}
            />
            <TouchableOpacity onPress={() => setMostrarSenha(v => !v)} hitSlop={8}>
              <Text style={s.toggleSenha}>{mostrarSenha ? 'ocultar' : 'mostrar'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {erro && (
          <View style={s.erroBox}>
            <Text style={s.erroText}>{erro}</Text>
          </View>
        )}

        <TouchableOpacity
          style={[s.btnPrimary, loading && s.btnDisabled]}
          onPress={handleLogin}
          activeOpacity={0.8}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#0e1f14" size="small" />
            : <Text style={s.btnPrimaryText}>Entrar</Text>
          }
        </TouchableOpacity>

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
  field: { gap: 4 },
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
    fontSize: 16,
    color: colors.ink,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 0,
  },
  inputErro: {
    borderColor: colors.warn,
  },
  inputInner: {
    flex: 1,
    fontSize: 16,
    color: colors.ink,
    paddingVertical: 14,
  },
  toggleSenha: {
    fontSize: 13,
    color: colors.ink3,
    paddingLeft: 8,
  },
  erroBox: {
    backgroundColor: colors.warnSoft,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginTop: -4,
  },
  erroText: {
    fontSize: 13,
    color: colors.warn,
    fontWeight: '600',
  },
  btnPrimary: {
    backgroundColor: colors.accent,
    borderRadius: 10,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  btnPrimaryText: {
    fontWeight: '700',
    fontSize: 17,
    color: '#0e1f14',
  },
  muted: {
    fontSize: 13,
    color: colors.ink3,
  },
});
