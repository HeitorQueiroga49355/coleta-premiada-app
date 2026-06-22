import { Tabs } from 'expo-router';
import { Text, View, StyleSheet } from 'react-native';
import { Home, PlusCircle, ClipboardList, User } from 'lucide-react-native';
import { colors } from '@/constants/theme';

function TabIcon({ icon: Icon, label, active }: { icon: React.ComponentType<{ size: number; color: string; strokeWidth: number }>; label: string; active: boolean }) {
  return (
    <View style={s.item}>
        <Icon size={24} color={active ? colors.selectedNavOption : colors.ink3} strokeWidth={2} />
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          borderTopWidth: 1.5,
          borderTopColor: colors.ink,
          backgroundColor: colors.paper,
          height: 62,
          paddingTop: 4,
          paddingBottom: 8,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="explore"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon icon={Home} label="Início" active={focused} />,
        }}
      />
      <Tabs.Screen
        name="coletar"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon icon={PlusCircle} label="Coletar" active={focused} />,
        }}
      />
      <Tabs.Screen
        name="historico"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon icon={ClipboardList} label="Histórico" active={focused} />,
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon icon={User} label="Perfil" active={focused} />,
        }}
      />
    </Tabs>
  );
}

const s = StyleSheet.create({
  item: {
    alignItems: 'center',
    gap: 3,
    paddingTop: 2,
  },
  icon: {
    width: 32,
    height: 26,
    borderWidth: 1.5,
    borderColor: colors.ink3,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentInk,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.ink3,
  },
  labelActive: {
    color: colors.accentInk,
  },
});
