import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { imageSource } from '@/lib/config';
import { colors } from '@/lib/theme';
import { useT } from '@/i18n';
import { productMessages } from '@/i18n/messages/product';

/** Галерея товару: гортання, точки, повноекранний перегляд. */
export function Gallery({ images, title }: { images: { url: string }[]; title: string }) {
  const t = useT(productMessages);
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const [viewer, setViewer] = useState<number | null>(null);
  const h = Math.min(width * 0.8, 380);

  if (!images.length) {
    return (
      <View style={{ height: h, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.gray50 }}>
        <Text style={{ color: colors.gray400 }}>{t('photoUnavailable')}</Text>
      </View>
    );
  }
  return (
    <View>
      <FlatList
        data={images}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(img, i) => `${img.url}-${i}`}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item, index: i }) => (
          <Pressable onPress={() => setViewer(i)}>
            <Image
              source={imageSource(item.url, width)}
              style={{ width, height: h }}
              contentFit="contain"
              accessibilityLabel={title}
              transition={150}
              priority={i === 0 ? 'high' : 'low'}
            />
          </Pressable>
        )}
      />
      {images.length > 1 ? (
        <View style={styles.dots}>
          {images.map((_, i) => (
            <View key={i} style={[styles.dot, { backgroundColor: i === index ? colors.orange600 : colors.gray300 }]} />
          ))}
        </View>
      ) : null}
      <ImageViewer images={images} index={viewer} onClose={() => setViewer(null)} />
    </View>
  );
}

/** Повноекранний перегляд фото з гортанням. */
export function ImageViewer({ images, index, onClose }: { images: { url: string }[]; index: number | null; onClose: () => void }) {
  const { width } = useWindowDimensions();
  const t = useT(productMessages);
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={index != null} animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: colors.white }}>
        <FlatList
          data={images}
          horizontal
          pagingEnabled
          initialScrollIndex={index ?? 0}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          keyExtractor={(img, i) => `v-${img.url}-${i}`}
          renderItem={({ item }) => <Image source={imageSource(item.url, width)} style={{ width, height: '100%' }} contentFit="contain" />}
        />
        <Pressable style={[styles.close, { top: insets.top + 12 }]} onPress={onClose} accessibilityLabel={t('close')}>
          <X size={26} color={colors.gray900} />
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  close: { position: 'absolute', right: 16, backgroundColor: colors.gray100, borderRadius: 20, padding: 8 },
});
