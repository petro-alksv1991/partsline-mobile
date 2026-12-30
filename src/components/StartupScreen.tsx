import { useEffect, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useT } from '@/i18n';
import { garageMessages } from '@/i18n/messages/garage';

// Картинка 900×2000 (оригінал 900×1600 + по 200 px чорного переходу зверху й знизу, щоб вкривати
// високі екрани без обрізання логотипа). Доріжка смуги в ній — x 179..733, y 1041..1065.
const IMG_W = 900;
const IMG_H = 2000;
const TRACK = { x: 179, y: 1041, w: 554, h: 24 };

const STEP_MS = 350;
const FADE_MS = 300;
// Навіть якщо все вже в кеші, екран видно щонайменше стільки (від моменту, коли з'явилась картинка).
const MIN_VISIBLE_MS = 1500;

const hideNativeSplash = () => {
  // Кадр затримки, щоб картинка встигла намалюватись під нативним сплешем.
  requestAnimationFrame(() => SplashScreen.hideAsync().catch(() => {}));
};

/**
 * Екран завантаження поверх застосунку. Смуга показує `progress` (0..1);
 * коли `ready`, смуга доходить до кінця, екран згасає і викликає `onFinish`.
 */
export function StartupScreen({ progress, ready, onFinish }: { progress: number; ready: boolean; onFinish: () => void }) {
  const t = useT(garageMessages);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const fill = useSharedValue(0);
  const opacity = useSharedValue(1);
  const [shownAt, setShownAt] = useState<number | null>(null);

  useEffect(() => {
    fill.value = withTiming(progress, { duration: STEP_MS, easing: Easing.out(Easing.quad) });
  }, [progress, fill]);

  useEffect(() => {
    if (!ready || shownAt == null) return;
    const wait = Math.max(STEP_MS + 150, MIN_VISIBLE_MS - (Date.now() - shownAt));
    const fade = setTimeout(() => {
      opacity.value = withTiming(0, { duration: FADE_MS });
    }, wait);
    const finish = setTimeout(onFinish, wait + FADE_MS);
    return () => {
      clearTimeout(fade);
      clearTimeout(finish);
    };
  }, [ready, shownAt, opacity, onFinish]);

  const containerStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  // Картинка вписана як contentFit="cover": масштаб і зсув, щоб покласти смугу точно на доріжку.
  const track = size
    ? (() => {
        const s = Math.max(size.w / IMG_W, size.h / IMG_H);
        const ox = (size.w - IMG_W * s) / 2;
        const oy = (size.h - IMG_H * s) / 2;
        return { left: ox + TRACK.x * s, top: oy + TRACK.y * s, width: TRACK.w * s, height: TRACK.h * s };
      })()
    : null;

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.root, containerStyle]}
      onLayout={(e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
      accessibilityRole="progressbar"
      accessibilityLabel={t('loading')}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}>
      <Image
        source={require('@/assets/images/loading-screen.jpg')}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        onDisplay={() => {
          setShownAt((t) => t ?? Date.now());
          hideNativeSplash();
        }}
        onError={() => {
          setShownAt((t) => t ?? Date.now());
          hideNativeSplash();
        }}
      />
      {track ? (
        <View style={[styles.track, track, { borderRadius: track.height / 2 }]}>
          <Animated.View style={[styles.fill, { borderRadius: track.height / 2 }, fillStyle]}>
            <View style={[styles.shine, { borderRadius: track.height / 2 }]} />
          </Animated.View>
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: '#000', zIndex: 100 },
  track: { position: 'absolute', overflow: 'hidden' },
  fill: {
    height: '100%',
    backgroundColor: '#e3101b',
    shadowColor: '#ff1a1a',
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  shine: { position: 'absolute', left: 0, right: 0, top: 0, height: '45%', backgroundColor: 'rgba(255,140,140,0.35)' },
});
