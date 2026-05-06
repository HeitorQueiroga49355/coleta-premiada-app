import { View, Text, StyleSheet } from 'react-native';
import { colors } from '@/constants/theme';

export function SectionHeader({ children }: { children: string }) {
  return (
    <View style={s.row}>
      <Text style={s.text}>{children}</Text>
      <View style={s.rule} />
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 2,
  },
  text: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink2,
  },
  rule: {
    flex: 1,
    height: 1,
    backgroundColor: colors.hair,
  },
});
