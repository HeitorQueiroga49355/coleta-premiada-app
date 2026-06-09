import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { AppBar } from '@/components/ui/AppBar';
import { Card } from '@/components/ui/Card';
import { Steps } from '@/components/ui/Steps';
import { Btn } from '@/components/ui/Btn';
import { SectionHeader } from '@/components/ui/SectionHeader';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫'];

type Params = {
  imovel_id: string;
  endereco: string;
  morador: string;
};

export default function PesarScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    imovel_id = '',
    endereco = 'Rua das Flores, 168',
    morador = '',
  } = useLocalSearchParams<Params>();

  const [pesoStr, setPesoStr] = useState('');

  function handleKey(k: string) {
    if (k === '⌫') {
      setPesoStr(prev => prev.slice(0, -1));
      return;
    }
    if (k === ',') {
      if (!pesoStr.includes(',')) setPesoStr(prev => prev + ',');
      return;
    }
    const commaIdx = pesoStr.indexOf(',');
    if (commaIdx !== -1 && pesoStr.length - commaIdx >= 4) return;
    if (pesoStr === '0') { setPesoStr(k); return; }
    setPesoStr(prev => prev + k);
  }

  const [intPart, decPart] = pesoStr.split(',');

  function avancar() {
    const peso = parseFloat(pesoStr.replace(',', '.')) || 0;
    router.push({
      pathname: '/coletar/foto',
      params: {
        imovel_id,
        endereco,
        morador,
        peso_total_kg: String(peso),
      },
    });
  }

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <AppBar title="Pesar material" sub={String(endereco)} back />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.body}>
        <Steps total={4} current={2} />

        <SectionHeader>Quanto pesa? (kg)</SectionHeader>
        <Card style={{ padding: 12 }}>
          <View style={s.readout}>
            <Text style={s.readoutNum}>{intPart || '0'}</Text>
            {decPart !== undefined && (
              <Text style={[s.readoutNum, { color: colors.accentInk }]}>,{decPart}</Text>
            )}
            <Text style={s.readoutUnit}> kg</Text>
          </View>
        </Card>

        <View style={s.numpad}>
          {KEYS.map(k => (
            <TouchableOpacity
              key={k}
              style={[s.key, (k === ',' || k === '⌫') && s.keyFn]}
              onPress={() => handleKey(k)}
              activeOpacity={0.7}
            >
              <Text style={[s.keyText, (k === ',' || k === '⌫') && s.keyFnText]}>{k}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Btn
          variant="primary"
          onPress={avancar}
        >
          Continuar →
        </Btn>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  body: { padding: 16, gap: 12, paddingBottom: 24 },
  readout: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center' },
  readoutNum: { fontWeight: '700', fontSize: 64, lineHeight: 72, color: colors.ink, letterSpacing: -2 },
  readoutUnit: { fontSize: 16, color: colors.ink3, fontWeight: '600', marginLeft: 4 },
  numpad: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  key: {
    width: '31%',
    borderWidth: 1.8,
    borderColor: colors.ink,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.paper,
    minHeight: 54,
  },
  keyFn: { backgroundColor: colors.paper2 },
  keyText: { fontWeight: '700', fontSize: 24, color: colors.ink },
  keyFnText: { fontSize: 14 },
});
