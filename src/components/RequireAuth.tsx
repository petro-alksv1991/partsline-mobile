import type { ReactNode } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/store/auth';
import { Button, Empty } from '@/components/ui';

/** Показує вміст лише для авторизованого користувача. */
export function RequireAuth({ children, text = 'Veuillez vous connecter.' }: { children: ReactNode; text?: string }) {
  const token = useAuth((s) => s.token);
  if (token) return <>{children}</>;
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
      <Empty text={text}>
        <Button title="Se connecter" variant="black" onPress={() => router.push('/auth/login')} />
      </Empty>
    </View>
  );
}
