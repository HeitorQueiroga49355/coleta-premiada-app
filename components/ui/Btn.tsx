import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { colors } from '@/constants/theme';

type BtnVariant = 'default' | 'primary' | 'ghost' | 'danger';

type BtnProps = {
  children: React.ReactNode;
  variant?: BtnVariant;
  onPress?: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
};

export function Btn({ children, variant = 'default', onPress, style, textStyle }: BtnProps) {
  return (
    <TouchableOpacity
      style={[s.base, s[variant], style]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[s.text, variant === 'primary' && s.primaryText, textStyle]}>
        {children}
      </Text>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  base: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.ink,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  default: { backgroundColor: colors.paper },
  primary: { backgroundColor: colors.accent },
  ghost: { backgroundColor: 'transparent' },
  danger: { backgroundColor: colors.warnSoft },
  text: {
    fontWeight: '700',
    fontSize: 17,
    color: colors.ink,
    textAlign: 'center',
  },
  primaryText: { color: '#0e1f14' },
});
