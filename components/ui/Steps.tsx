import { View, StyleSheet } from 'react-native';
import { colors } from '@/constants/theme';

export function Steps({ total, current }: { total: number; current: number }) {
  return (
    <View style={s.row}>
      {Array.from({ length: total }).map((_, i) => (
        <View key={i} style={[s.step, i < current && s.on]} />
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 6,
  },
  step: {
    flex: 1,
    height: 4,
    backgroundColor: colors.hair2,
    borderRadius: 2,
  },
  on: { backgroundColor: colors.accentInk },
});
