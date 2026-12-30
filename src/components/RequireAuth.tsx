import type { ReactNode } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/store/auth';
import { Button, Empty } from '@/components/ui';
import { useT } from '@/i18n';
import { accountMessages } from '@/i18n/messages/account';

/** Показує вміст лише для авторизованого користувача. */
export function RequireAuth({ children, text }: { children: ReactNode; text?: string }) {
  const t = useT(accountMessages);
  const token = useAuth((s) => s.token);
  if (token) return <>{children}</>;
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
      <Empty text={text ?? t('pleaseLogin')}>
        <Button title={t('signIn')} variant="black" onPress={() => router.push('/auth/login')} />
      </Empty>
    </View>
  );
}
