import { View, Text, StyleSheet, ViewStyle, TouchableOpacity } from 'react-native';
import { colors } from '@/constants/theme';

type ChipVariant = 'default' | 'on' | 'warn';

type ChipProps = {
  children: string;
  variant?: ChipVariant;
  dot?: boolean;
  style?: ViewStyle;
  onPress?: () => void;
};

export function Chip({ children, variant = 'default', dot, style, onPress }: ChipProps) {
  const inner = (
    <>
      {dot && <View style={[s.dot, variant === 'on' && s.dotOn]} />}
      <Text style={[s.text, variant === 'on' && s.textOn]}>{children}</Text>
    </>
  );

  if (onPress) {
    return (
      <TouchableOpacity style={[s.base, s[variant], style]} onPress={onPress} activeOpacity={0.7}>
        {inner}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[s.base, s[variant], style]}>
      {inner}
    </View>
  );
}

const s = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: 999,
    backgroundColor: colors.paper,
  },
  default: {},
  on: { backgroundColor: colors.accent, borderColor: colors.ink },
  warn: { backgroundColor: colors.warnSoft, borderColor: colors.ink },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.ink,
  },
  dotOn: { backgroundColor: '#0e1f14' },
  text: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  textOn: { color: '#0e1f14' },
});
