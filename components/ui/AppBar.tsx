import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@/constants/theme';

type AppBarProps = {
  title: string;
  sub?: string;
  back?: boolean;
  right?: React.ReactNode;
};

export function AppBar({ title, sub, back, right }: AppBarProps) {
  const router = useRouter();
  return (
    <View style={s.container}>
      {back && (
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
          <Text style={s.backText}>←</Text>
        </TouchableOpacity>
      )}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={s.title} numberOfLines={1}>{title}</Text>
        {sub && <Text style={s.sub} numberOfLines={1}>{sub}</Text>}
      </View>
      {right}
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.ink,
    backgroundColor: colors.paper,
  },
  backBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: { fontSize: 16, color: colors.ink },
  title: {
    fontWeight: '700',
    fontSize: 20,
    letterSpacing: -0.2,
    color: colors.ink,
  },
  sub: {
    fontSize: 12,
    color: colors.ink3,
    fontWeight: '500',
    marginTop: 1,
  },
});
