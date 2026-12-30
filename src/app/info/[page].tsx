import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Construction } from 'lucide-react-native';
import { colors, radius } from '@/lib/theme';
import { Button } from '@/components/ui';
import { useT, type Translator } from '@/i18n';
import { garageMessages } from '@/i18n/messages/garage';
import { infoMessages } from '@/i18n/messages/info';

type InfoKey = keyof typeof infoMessages.fr;
type InfoT = Translator<InfoKey>;

/** Текст із підтримкою `**жирного**` фрагмента. */
const Rich = ({ text }: { text: string }) => (
  <>
    {text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 === 1 ? <B key={i}>{part}</B> : part))}
  </>
);
const P = ({ children }: { children: ReactNode }) => <Text style={s.p}>{children}</Text>;
const B = ({ children }: { children: ReactNode }) => <Text style={{ fontWeight: '700' }}>{children}</Text>;
const H = ({ children }: { children: ReactNode }) => <Text style={s.h2}>{children}</Text>;
const H3 = ({ children }: { children: ReactNode }) => <Text style={s.h3}>{children}</Text>;
const Li = ({ items }: { items: string[] }) => (
  <View style={{ gap: 6, marginBottom: 12 }}>
    {items.map((t) => (
      <View key={t} style={{ flexDirection: 'row', gap: 8 }}>
        <Text style={s.p}>•</Text>
        <Text style={[s.p, { flex: 1, marginBottom: 0 }]}>{t}</Text>
      </View>
    ))}
  </View>
);

const SHIPPING: [InfoKey, string][] = [
  ['cDE', '6,50€'], ['cAT', '9,50€'], ['cBE', '11,90€'], ['cBG', '21,95€'], ['cCY', '21,95€'],
  ['cHR', '21,95€'], ['cDK', '16,95€'], ['cES', '17,85€'], ['cFI', '14,90€'], ['cGR', '21,95€'],
  ['cHU', '21,95€'], ['cIE', '21,95€'], ['cIT', '11,90€'], ['cLV', '21,95€'], ['cLT', '21,95€'],
  ['cLU', '12,95€'], ['cMT', '21,95€'], ['cNL', '11,90€'], ['cPT', '17,50€'], ['cCZ', '21,95€'],
  ['cRO', '21,95€'], ['cSK', '21,95€'], ['cSI', '21,95€'], ['cSE', '17,85€'],
];

function About({ t }: { t: InfoT }) {
  return (
    <>
      <Text style={s.h1}>{t('aboutTitle')}</Text>
      <P><Rich text={t('aboutP1')} /></P>
      <P><Rich text={t('aboutP2')} /></P>
      <P>{t('aboutP3')}</P>
      <H>{t('aboutH1')}</H>
      <P>{t('aboutP4')}</P>
      <H>{t('aboutH2')}</H>
      <P>{t('aboutP5')}</P>
      <Button title={t('backHome')} variant="outline" onPress={() => router.navigate('/')} style={{ alignSelf: 'flex-start', marginTop: 16 }} />
    </>
  );
}

function Livraison({ t }: { t: InfoT }) {
  return (
    <>
      <Text style={s.h1}>{t('delTitle')}</Text>
      <P>{t('delP1')}</P>
      <P>DHL • UPS • Raben</P>
      <H>{t('delFrance')}</H>
      <P><Rich text={t('delP2')} /></P>
      <H>{t('delAbroad')}</H>
      <View style={s.table}>
        {SHIPPING.map(([c, p], i) => (
          <View key={c} style={[s.tr, i % 2 === 1 && { backgroundColor: colors.white }]}>
            <Text style={{ flex: 1, color: colors.gray800 }}>{t(c)}</Text>
            <Text style={{ fontWeight: '600' }}>{p}</Text>
          </View>
        ))}
        <Text style={{ padding: 10, fontSize: 12, color: colors.gray600 }}>{t('delNote')}</Text>
      </View>
      <H>{t('delBulkyH')}</H>
      <P>{t('delBulkyP')}</P>
      <H>{t('delTimesH')}</H>
      <P>{t('delTimesP1')}</P>
      <P>{t('delTimesP2')}</P>
      <P>{t('delTimesP3')}</P>
    </>
  );
}

function Retours({ t }: { t: InfoT }) {
  return (
    <>
      <Text style={s.h1}>{t('retTitle')}</Text>
      <H>{t('retH')}</H>
      <P>{t('retP1')}</P>
      <P>{t('retP2')}</P>
      <P>{t('retP3')}</P>
      <Li items={[t('retLi1'), t('retLi2'), t('retLi3')]} />
      <P>{t('retP4')}</P>
      <P>{t('retP5')}</P>
      <P>{t('retP6')}</P>
      <H3>{t('retH1')}</H3>
      <P>{t('retP7')}</P>
      <P>{t('retP8')}</P>
      <P>{t('retP9')}</P>
      <H3>{t('retH2')}</H3>
      <P>{t('retP10')}</P>
      <P>{t('retP11')}</P>
      <H3>{t('retH3')}</H3>
      <P>{t('retP12')}</P>
      <Li items={[t('retLiA1'), t('retLiA2')]} />
      <P>{t('retP13')}</P>
      <P>{t('retP14')}</P>
      <Li items={[t('retLiB1'), t('retLiB2'), t('retLiB3'), t('retLiB4'), t('retLiB5')]} />
      <P>{t('retP15')}</P>
      <P>{t('retP16')}</P>
      <P>{t('retP17')}</P>
    </>
  );
}

const PAGES: Record<string, { title: 'linkAbout' | 'linkDelivery' | 'linkReturns'; C: (p: { t: InfoT }) => React.JSX.Element }> = {
  about: { title: 'linkAbout', C: About },
  livraison: { title: 'linkDelivery', C: Livraison },
  retours: { title: 'linkReturns', C: Retours },
};

export default function InfoPage() {
  const { page } = useLocalSearchParams<{ page: string }>();
  const t = useT(infoMessages);
  const tg = useT(garageMessages);
  const def = PAGES[page ?? ''];
  if (!def) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: colors.white }}>
        <Stack.Screen options={{ title: tg('linkCareers') }} />
        <Construction size={40} color={colors.gray400} />
        <Text style={{ fontSize: 18, fontWeight: '600' }}>{tg('inDevelopment')}</Text>
      </View>
    );
  }
  return (
    <ScrollView style={{ backgroundColor: colors.white }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <Stack.Screen options={{ title: tg(def.title) }} />
      <def.C t={t} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  h1: { fontSize: 24, fontWeight: '700', marginBottom: 16, color: colors.gray900 },
  h2: { fontSize: 19, fontWeight: '600', marginTop: 20, marginBottom: 10, color: colors.gray900 },
  h3: { fontSize: 17, fontWeight: '600', marginTop: 12, marginBottom: 10, color: colors.gray900 },
  p: { fontSize: 15, lineHeight: 22, color: colors.gray800, marginBottom: 12 },
  table: { backgroundColor: colors.gray50, borderRadius: radius.md, borderWidth: 1, borderColor: colors.gray200, overflow: 'hidden' },
  tr: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 8 },
});
