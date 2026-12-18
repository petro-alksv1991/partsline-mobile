import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { colors } from '@/lib/theme';
import { useT } from '@/i18n';
import { shopMessages } from '@/i18n/messages/shop';

const BANNERS = [
  { key: '1', src: require('@/assets/images/banners/baner_1.jpg'), appointment: true },
  { key: '2', src: require('@/assets/images/banners/baner_2.jpeg') },
  { key: '3', src: require('@/assets/images/banners/baner_3.jpeg') },
  { key: '4', src: require('@/assets/images/banners/baner_4.jpg') },
];
const AUTOPLAY_MS = 10_000;

/** Банери головної (як components/home/banner-carousel.tsx): 2:1, автопрокрутка 10 с. */
export function BannerCarousel() {
  const { width } = useWindowDimensions();
  const t = useT(shopMessages);
  const listRef = useRef<FlatList>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      const next = (current + 1) % BANNERS.length;
      listRef.current?.scrollToIndex({ index: next, animated: true });
      setCurrent(next);
    }, AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [current]);

  return (
    <View style={{ paddingTop: 8 }}>
      <FlatList
        ref={listRef}
        data={BANNERS}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(b) => b.key}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        onMomentumScrollEnd={(e) => setCurrent(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item, index }) => (
          <Pressable
            disabled={!item.appointment}
            onPress={() => router.navigate('/service')}
            accessibilityLabel={item.appointment ? t('bannerAppointment') : t('bannerPromo', { n: index + 1 })}>
            <Image source={item.src} style={{ width, height: width / 2 }} contentFit="fill" />
          </Pressable>
        )}
      />
      <View style={styles.dots}>
        {BANNERS.map((b, i) => (
          <Pressable
            key={b.key}
            hitSlop={6}
            onPress={() => {
              listRef.current?.scrollToIndex({ index: i, animated: true });
              setCurrent(i);
            }}
            style={[styles.dot, { backgroundColor: i === current ? colors.orange600 : colors.gray300 }]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 12 },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
