import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import {
  Briefcase,
  ChevronRight,
  ClipboardList,
  Info,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  FileLock2,
  Truck,
  User as UserIcon,
  UserPlus,
  Users,
} from 'lucide-react-native';
import type { ComponentType, ReactNode } from 'react';
import { api } from '@/lib/api';
import { API_URL } from '@/lib/config';
import { unregisterPush } from '@/lib/push';
import { colors, radius } from '@/lib/theme';
import { useAuth } from '@/store/auth';
import { Button } from '@/components/ui';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useT } from '@/i18n';
import { accountMessages } from '@/i18n/messages/account';

type Icon = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

const hero = require('@/assets/images/account-hero.jpg');

type Key = keyof typeof accountMessages.fr;

// Ключі перекладу замість тексту — підписи беруться через t() під час рендеру.
const ABOUT: { icon: Icon; label: Key; href: Href }[] = [
  { icon: Users, label: 'aboutUs', href: '/info/about' },
  { icon: Truck, label: 'deliveryInfo', href: '/info/livraison' },
  { icon: ShieldCheck, label: 'returns', href: '/info/retours' },
  { icon: Mail, label: 'contact', href: '/contact' },
  { icon: Briefcase, label: 'careers', href: '/info/careers' },
  { icon: FileLock2, label: 'privacy', href: `${API_URL}/confidentialite` as Href },
];

export default function Account() {
  const t = useT(accountMessages);
  const { token, user, signOutLocal } = useAuth();
  const qc = useQueryClient();
  const insets = useSafeAreaInsets();

  async function logout() {
    // Обидва запити захоплюють Bearer-токен синхронно, до signOutLocal().
    void unregisterPush();
    api('/auth/logout', { method: 'POST' }).catch(() => {});
    signOutLocal();
    qc.clear();
  }

  if (!token) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={{ paddingTop: insets.top, backgroundColor: colors.white }}>
          <Image source={hero} style={styles.hero} contentFit="cover" />
        </View>

        <View style={styles.body}>
          <View style={[styles.card, styles.guest]}>
            <View style={styles.avatar}>
              <UserIcon size={30} color={colors.white} />
            </View>
            <Text style={styles.guestTitle}>{t('guestTitle')}</Text>
            <Text style={styles.guestText}>
              {t('guestText')}
            </Text>
            <Button title={t('signIn')} variant="brand" onPress={() => router.push('/auth/login')} style={{ alignSelf: 'stretch' }} />
            <Button
              title={t('signUp')}
              variant="outline"
              icon={<UserPlus size={18} color={colors.brandRed} />}
              onPress={() => router.push('/auth/register')}
              style={{ alignSelf: 'stretch', borderColor: colors.brandRed }}
              textStyle={{ color: colors.brandRed }}
            />
          </View>

          <View style={styles.card}>
            {ABOUT.map((a, i) => (
              <Item key={a.label} icon={a.icon} label={t(a.label)} href={a.href} last={i === ABOUT.length - 1} />
            ))}
          </View>
        </View>
      </ScrollView>
    );
  }

  const name = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.email;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: 24 }}>
      <View style={{ paddingTop: insets.top, backgroundColor: colors.white }}>
        <Image source={hero} style={styles.hero} contentFit="cover" />
        <View style={[styles.lang, { top: insets.top + 8 }]}>
          <LanguageSwitcher />
        </View>
      </View>

      <View style={styles.body}>
        <Pressable onPress={() => router.push('/account/profile')} style={({ pressed }) => [styles.card, styles.profile, pressed && styles.pressed]}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(name || '?').charAt(0).toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name} numberOfLines={1}>{name}</Text>
            <Text style={styles.email} numberOfLines={1}>{user?.email}</Text>
            {user?.role === 'USER_PRO' ? <Text style={styles.pro}>PRO</Text> : null}
          </View>
          <ChevronRight size={22} color={colors.gray900} />
        </Pressable>

        <Section icon={UserIcon} title={t('sectionAccount')}>
          <Item icon={ClipboardList} label={t('orders')} href="/account/orders" />
          <Item icon={UserIcon} label={t('myInfo')} href="/account/profile" />
          <Item icon={MapPin} label={t('addressTitle')} href="/account/address" />
          <Item icon={KeyRound} label={t('passwordTitle')} href="/account/password" />
          <Item icon={ShoppingCart} label={t('cart')} href="/cart" />
          <Item icon={Trash2} label={t('deleteAccount')} href="/account/delete" last />
        </Section>

        <Section icon={Info} title={t('sectionAbout')}>
          {ABOUT.map((a, i) => (
            <Item key={a.label} icon={a.icon} label={t(a.label)} href={a.href} last={i === ABOUT.length - 1} />
          ))}
        </Section>

        <Pressable onPress={logout} style={({ pressed }) => [styles.card, styles.logout, pressed && styles.pressed]}>
          <LogOut size={20} color={colors.red600} />
          <Text style={{ color: colors.red600, fontWeight: '600', fontSize: 16 }}>{t('logout')}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function Section({ icon: I, title, children }: { icon: Icon; title: string; children: ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <View style={styles.sectionHead}>
        <I size={26} color={colors.brandRed} strokeWidth={1.8} />
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function Item({ icon: I, label, href, last }: { icon: Icon; label: string; href: Href; last?: boolean }) {
  // Зовнішні сторінки сайту (політика конфіденційності) відкриваємо в браузері.
  const open = () => (typeof href === 'string' && href.startsWith('http') ? Linking.openURL(href) : router.push(href));
  return (
    <Pressable onPress={open} style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
      <View style={styles.itemIcon}>
        <I size={24} color={colors.brandRed} strokeWidth={1.8} />
      </View>
      <View style={[styles.itemMain, !last && styles.itemBorder]}>
        <Text style={styles.itemLabel}>{label}</Text>
        <ChevronRight size={20} color={colors.gray900} />
      </View>
    </Pressable>
  );
}

const cardShadow = {
  shadowColor: '#000',
  shadowOpacity: 0.07,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 },
  elevation: 3,
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.appBg },
  hero: { width: '100%', aspectRatio: 726 / 215 },
  lang: { position: 'absolute', right: 12 },
  body: { paddingHorizontal: 16, gap: 18, marginTop: -14 },
  card: { backgroundColor: colors.white, borderRadius: 18, overflow: 'hidden', ...cardShadow },
  pressed: { opacity: 0.75 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, overflow: 'visible' },
  guest: { padding: 20, alignItems: 'center', gap: 12 },
  guestTitle: { fontSize: 22, fontWeight: '700', color: colors.gray900 },
  guestText: { fontSize: 15, lineHeight: 21, color: colors.gray600, textAlign: 'center', marginBottom: 4 },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.brandRed, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontSize: 26, fontWeight: '700' },
  name: { fontSize: 18, fontWeight: '700', color: colors.gray900 },
  email: { fontSize: 14, color: colors.gray600, marginTop: 2 },
  pro: { alignSelf: 'flex-start', marginTop: 4, backgroundColor: colors.orange, color: colors.white, fontSize: 11, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.full, overflow: 'hidden' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 4 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: colors.gray900 },
  item: { flexDirection: 'row', alignItems: 'center', paddingLeft: 16 },
  itemIcon: { width: 28, alignItems: 'center' },
  itemMain: { flex: 1, flexDirection: 'row', alignItems: 'center', marginLeft: 14, paddingRight: 16, paddingVertical: 15 },
  itemBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.gray200 },
  itemLabel: { flex: 1, fontSize: 16, fontWeight: '500', color: colors.gray900 },
  logout: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 15, borderWidth: 1, borderColor: colors.red100 },
});
