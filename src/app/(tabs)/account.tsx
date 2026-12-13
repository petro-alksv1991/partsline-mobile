import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, Car, ChevronRight, ClipboardList, History, KeyRound, LogOut, MapPin, User as UserIcon, UserPlus } from 'lucide-react-native';
import type { ComponentType } from 'react';
import { api } from '@/lib/api';
import { unregisterPush } from '@/lib/push';
import { colors, radius, shadow } from '@/lib/theme';
import { useAuth } from '@/store/auth';
import { Button } from '@/components/ui';
import { InfoLinks } from '@/components/InfoLinks';

type Icon = ComponentType<{ size?: number; color?: string }>;

export default function Account() {
  const { token, user, signOutLocal } = useAuth();
  const qc = useQueryClient();
  const notif = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api<{ hasUnseen: boolean }>('/account/notifications'),
    enabled: !!token,
  });

  async function logout() {
    // Обидва запити захоплюють Bearer-токен синхронно, до signOutLocal().
    void unregisterPush();
    api('/auth/logout', { method: 'POST' }).catch(() => {});
    signOutLocal();
    qc.clear();
  }

  if (!token) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.gray50 }} contentContainerStyle={{ padding: 16, gap: 16 }}>
        <View style={styles.guest}>
          <View style={styles.avatar}>
            <UserIcon size={28} color={colors.white} />
          </View>
          <Text style={{ fontSize: 20, fontWeight: '700' }}>Compte</Text>
          <Text style={{ color: colors.gray600, textAlign: 'center' }}>
            Connectez-vous pour suivre vos commandes, vos rendez-vous et l&apos;historique d&apos;entretien de votre véhicule.
          </Text>
          <Button title="Se connecter" variant="black" onPress={() => router.push('/auth/login')} style={{ alignSelf: 'stretch' }} />
          <Button title="S'inscrire" variant="outline" icon={<UserPlus size={18} color={colors.gray900} />} onPress={() => router.push('/auth/register')} style={{ alignSelf: 'stretch' }} />
        </View>
        <InfoLinks />
      </ScrollView>
    );
  }

  const name = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.email;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.gray50 }} contentContainerStyle={{ padding: 16, gap: 16 }}>
      <View style={styles.head}>
        <View style={[styles.avatar, { backgroundColor: colors.brandRed }]}>
          <Text style={{ color: colors.white, fontSize: 20, fontWeight: '700' }}>{(name || '?').charAt(0).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.white, fontWeight: '700', fontSize: 16 }} numberOfLines={1}>{name}</Text>
          <Text style={{ color: colors.gray400, fontSize: 13 }} numberOfLines={1}>{user?.email}</Text>
          {user?.role === 'USER_PRO' ? <Text style={styles.pro}>PRO</Text> : null}
        </View>
      </View>

      <Group>
        <Item icon={Car} label="Mon garage" href="/account/garage" />
        <Item icon={Calendar} label="Prendre rendez-vous" href="/service" dot={notif.data?.hasUnseen} />
        <Item icon={History} label="Mes rendez-vous" href="/account/appointments" />
        <Item icon={ClipboardList} label="Commandes" href="/account/orders" last />
      </Group>
      <Group title="Profil">
        <Item icon={UserIcon} label="Mes informations" href="/account/profile" />
        <Item icon={MapPin} label="Adresse" href="/account/address" />
        <Item icon={KeyRound} label="Mot de passe" href="/account/password" last />
      </Group>
      <InfoLinks />
      <Pressable onPress={logout} style={styles.logout}>
        <LogOut size={18} color={colors.red600} />
        <Text style={{ color: colors.red600, fontWeight: '600' }}>Se déconnecter</Text>
      </Pressable>
    </ScrollView>
  );
}

function Group({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      {title ? <Text style={styles.groupTitle}>{title}</Text> : null}
      <View style={styles.group}>{children}</View>
    </View>
  );
}

function Item({ icon: I, label, href, last, dot }: { icon: Icon; label: string; href: Href; last?: boolean; dot?: boolean }) {
  return (
    <Pressable onPress={() => router.push(href)} style={({ pressed }) => [styles.item, !last && styles.itemBorder, pressed && { backgroundColor: colors.gray50 }]}>
      <View>
        <I size={20} color={colors.gray700} />
        {dot ? <View style={styles.dot} /> : null}
      </View>
      <Text style={{ flex: 1, fontSize: 15, color: colors.gray900 }}>{label}</Text>
      <ChevronRight size={18} color={colors.gray400} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  guest: { backgroundColor: colors.white, borderRadius: radius.xl, padding: 20, alignItems: 'center', gap: 12, ...shadow.card },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.black, alignItems: 'center', justifyContent: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.black, borderRadius: radius.xl, padding: 16 },
  pro: { alignSelf: 'flex-start', marginTop: 4, backgroundColor: colors.orange, color: colors.white, fontSize: 11, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, overflow: 'hidden' },
  groupTitle: { fontSize: 13, fontWeight: '600', color: colors.gray500, textTransform: 'uppercase', paddingHorizontal: 4 },
  group: { backgroundColor: colors.white, borderRadius: radius.xl, overflow: 'hidden', ...shadow.card },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 15 },
  itemBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.gray200 },
  dot: { position: 'absolute', top: -2, left: -2, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.brandRed, borderWidth: 1.5, borderColor: colors.white },
  logout: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: radius.xl, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.red100 },
});
