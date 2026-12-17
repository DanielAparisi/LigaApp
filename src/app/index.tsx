import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  Animated,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DiagonalBlock } from '../components/DiagonalBlock';
import { AppColors } from '../constants/colors';
import { Fonts } from '../constants/fonts';
import { useAuth } from '../providers/AuthProvider';
import { useTheme } from '../providers/ThemeProvider';

export default function IndexScreen() {
  const { session, role, loading } = useAuth();
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.88)).current;
  const progressAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 1400,
        useNativeDriver: false,
      }),
    ]).start();
  }, [fadeAnim, scaleAnim, progressAnim]);

  useEffect(() => {
    if (!loading) {
      const timeout = setTimeout(() => {
        if (!session) {
          router.replace('/(auth)/login');
        } else if (!role) {
          router.replace('/(auth)/seleccion-rol');
        } else {
          router.replace('/(app)/sedes');
        }
      }, 1500);

      return () => clearTimeout(timeout);
    }
  }, [loading, session, role, router]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['15%', '100%'],
  });

  return (
    <>
      <StatusBar barStyle={isDark ? 'dark-content' : 'light-content'} backgroundColor={colors.primary} />
      <View style={styles.container}>
        <DiagonalBlock height={insets.top + 360} />

        <Animated.View
          style={[
            styles.hero,
            {
              paddingTop: insets.top + 48,
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Image
            source={require('../../assets/images/logoA+7Naranja.jpg')}
            style={styles.logo}
            resizeMode="cover"
            accessibilityLabel="Logo Liga A+7"
          />

          <Text style={styles.title}>{'Liga\nA + 7'}</Text>

          <View style={styles.tag}>
            <Text style={styles.tagText}>Tu liga de barrio · Fútbol 7</Text>
          </View>
        </Animated.View>

        <View style={styles.loadingSection}>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
          </View>

          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.loadingText}>
              {loading ? 'Iniciando sesión...' : 'Entrando al campo...'}
            </Text>
          </View>
        </View>

        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 24) }]}>
          <View style={styles.versionBadge}>
            <Ionicons name="football" size={14} color={colors.primary} />
            <Text style={styles.versionText}>V1.0.0</Text>
          </View>
        </View>
      </View>
    </>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background.primary,
      justifyContent: 'space-between',
      paddingHorizontal: 24,
    },
    hero: {
      alignItems: 'flex-start',
      gap: 14,
    },
    logo: {
      width: 108,
      height: 108,
      borderRadius: 54,
      borderWidth: 5,
      borderColor: colors.background.primary,
      marginBottom: 8,
    },
    title: {
      fontFamily: Fonts.display,
      fontSize: 82,
      lineHeight: 80,
      textTransform: 'uppercase',
      color: colors.text.onPrimary,
    },
    tag: {
      paddingHorizontal: 14,
      paddingVertical: 5,
      backgroundColor: colors.background.primary,
      transform: [{ skewX: '-10deg' }],
    },
    tagText: {
      fontFamily: Fonts.heading,
      fontSize: 17,
      textTransform: 'uppercase',
      color: colors.text.primary,
    },
    loadingSection: {
      width: '100%',
      gap: 14,
    },
    progressTrack: {
      width: '100%',
      height: 6,
      backgroundColor: colors.background.secondary,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      backgroundColor: colors.primary,
    },
    loadingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    loadingText: {
      fontFamily: Fonts.heading,
      fontSize: 18,
      textTransform: 'uppercase',
      color: colors.text.secondary,
      letterSpacing: 0.5,
    },
    footer: {
      alignItems: 'flex-start',
    },
    versionBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 12,
      paddingVertical: 6,
      backgroundColor: colors.background.secondary,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
    },
    versionText: {
      fontFamily: Fonts.heading,
      fontSize: 14,
      color: colors.text.secondary,
      letterSpacing: 1,
    },
  });
