import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { colors } from '@/constants/theme';

type CardVariant = 'default' | 'soft' | 'accent';

type CardProps = {
  children: React.ReactNode;
  variant?: CardVariant;
  style?: StyleProp<ViewStyle>;
};

export function Card({ children, variant = 'default', style }: CardProps) {
  return (
    <View style={[s.base, s[variant], style]}>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  base: {
    borderWidth: 1.8,
    borderColor: colors.ink,
    borderRadius: 12,
    padding: 12,
    backgroundColor: colors.paper,
  },
  default: {},
  soft: { backgroundColor: colors.paper2 },
  accent: { backgroundColor: colors.accentSoft, borderColor: colors.accentInk },
});
