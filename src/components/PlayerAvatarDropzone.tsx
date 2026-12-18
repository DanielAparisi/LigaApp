import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppColors, getContrastTextColor } from '../constants/colors';
import { Fonts } from '../constants/fonts';
import { usePlayerPhoto } from '../hooks/usePlayerPhoto';
import { useTheme } from '../providers/ThemeProvider';
import { readAndResizeImageFile } from '../utils/playerPhotos';

interface PlayerAvatarDropzoneProps {
  storageKey: string;
  width?: number;
  height?: number;
  rounded?: boolean;
  fallbackColor?: string;
  fallbackLabel?: string | number;
  fallbackSublabel?: string;
  accessibilityLabel?: string;
}

export function PlayerAvatarDropzone({
  storageKey,
  width = 80,
  height = 92,
  rounded = false,
  fallbackColor,
  fallbackLabel,
  fallbackSublabel,
  accessibilityLabel = 'Foto de perfil del jugador',
}: PlayerAvatarDropzoneProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { photoUri, setPhoto, clearPhoto } = usePlayerPhoto(storageKey);

  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const dropContainerRef = useRef<React.ComponentRef<typeof View>>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragDepthRef = useRef(0);

  const bgFallback = fallbackColor ?? colors.primary;
  const fallbackTextColor = getContrastTextColor(bgFallback);
  const borderRadius = rounded ? Math.min(width, height) / 2 : 0;

  useEffect(() => {
    if (!errorMsg) return;
    const timer = setTimeout(() => setErrorMsg(null), 3200);
    return () => clearTimeout(timer);
  }, [errorMsg]);

  const processFile = useCallback(
    async (file: File) => {
      setErrorMsg(null);
      setProcessing(true);
      try {
        const resizedUri = await readAndResizeImageFile(file);
        await setPhoto(resizedUri);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'No se pudo cargar la imagen.';
        setErrorMsg(message);
      } finally {
        setProcessing(false);
      }
    },
    [setPhoto],
  );

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = dropContainerRef.current as unknown as HTMLElement | null;
    if (!node || typeof node.addEventListener !== 'function') return;

    const handleDragEnter = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dragDepthRef.current += 1;
      setIsDraggingOver(true);
    };

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'copy';
      }
    };

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
      if (dragDepthRef.current === 0) {
        setIsDraggingOver(false);
      }
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dragDepthRef.current = 0;
      setIsDraggingOver(false);

      const file = e.dataTransfer?.files?.[0];
      if (file) {
        void processFile(file);
      }
    };

    node.addEventListener('dragenter', handleDragEnter);
    node.addEventListener('dragover', handleDragOver);
    node.addEventListener('dragleave', handleDragLeave);
    node.addEventListener('drop', handleDrop);

    return () => {
      node.removeEventListener('dragenter', handleDragEnter);
      node.removeEventListener('dragover', handleDragOver);
      node.removeEventListener('dragleave', handleDragLeave);
      node.removeEventListener('drop', handleDrop);
    };
  }, [processFile]);

  const pickFromLibrary = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permiso necesario',
        'Necesitamos acceso a tu galería para elegir una foto de perfil.',
      );
      return;
    }

    setProcessing(true);
    setErrorMsg(null);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.75,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        await setPhoto(result.assets[0].uri);
      }
    } catch {
      setErrorMsg('No se pudo abrir la galería.');
    } finally {
      setProcessing(false);
    }
  }, [setPhoto]);

  const takePhotoWithCamera = useCallback(async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permiso necesario',
        'Necesitamos acceso a la cámara para hacer una foto de perfil.',
      );
      return;
    }

    setProcessing(true);
    setErrorMsg(null);
    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.75,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        await setPhoto(result.assets[0].uri);
      }
    } catch {
      setErrorMsg('No se pudo abrir la cámara.');
    } finally {
      setProcessing(false);
    }
  }, [setPhoto]);

  const handlePress = () => {
    if (Platform.OS === 'web') {
      fileInputRef.current?.click();
      return;
    }

    const buttons: {
      text: string;
      style?: 'default' | 'cancel' | 'destructive';
      onPress?: () => void;
    }[] = [
      { text: 'Elegir de la galería', onPress: () => void pickFromLibrary() },
      { text: 'Hacer foto con cámara', onPress: () => void takePhotoWithCamera() },
    ];

    if (photoUri) {
      buttons.push({
        text: 'Quitar foto',
        style: 'destructive',
        onPress: () => void clearPhoto(),
      });
    }

    buttons.push({ text: 'Cancelar', style: 'cancel' });

    Alert.alert('Foto de perfil', 'Elige cómo actualizar la foto', buttons);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) {
      void processFile(file);
    }
  };

  return (
    <View style={styles.wrapper}>
      <View
        ref={dropContainerRef}
        style={[
          styles.dropzone,
          { width, height, borderRadius },
          isDraggingOver && styles.dropzoneActive,
        ]}
      >
        <TouchableOpacity
          style={[styles.touchArea, { borderRadius }]}
          onPress={handlePress}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          accessibilityHint={
            Platform.OS === 'web'
              ? 'Arrastra una imagen aquí o pulsa para seleccionar una foto'
              : 'Pulsa para gestionar la foto de perfil'
          }
        >
          {photoUri ? (
            <Image
              source={{ uri: photoUri }}
              style={[styles.photo, { borderRadius }]}
              contentFit="cover"
              transition={150}
            />
          ) : (
            <View
              style={[
                styles.fallbackBox,
                { backgroundColor: bgFallback, borderRadius },
              ]}
            >
              {fallbackLabel !== undefined ? (
                <>
                  <Text style={[styles.fallbackNumber, { color: fallbackTextColor }]}>
                    {fallbackLabel}
                  </Text>
                  {fallbackSublabel ? (
                    <Text style={[styles.fallbackSub, { color: fallbackTextColor }]}>
                      {fallbackSublabel}
                    </Text>
                  ) : null}
                </>
              ) : (
                <Ionicons
                  name="person"
                  size={Math.round(Math.min(width, height) * 0.45)}
                  color={fallbackTextColor}
                />
              )}
            </View>
          )}

          {photoUri && fallbackLabel !== undefined && !rounded ? (
            <View style={[styles.dorsalMiniBadge, { backgroundColor: bgFallback }]}>
              <Text style={[styles.dorsalMiniText, { color: fallbackTextColor }]}>
                #{fallbackLabel}
              </Text>
            </View>
          ) : null}

          {!isDraggingOver && !processing ? (
            <View style={styles.cameraBadge}>
              <Ionicons name="camera" size={12} color={colors.text.onPrimary} />
            </View>
          ) : null}

          {isDraggingOver ? (
            <View style={[styles.dragOverlay, { borderRadius }]}>
              <Ionicons name="cloud-upload-outline" size={24} color={colors.text.onPrimary} />
              <Text style={styles.dragOverlayText}>Suelta aquí</Text>
            </View>
          ) : null}

          {processing ? (
            <View style={[styles.dragOverlay, { borderRadius }]}>
              <ActivityIndicator size="small" color={colors.text.onPrimary} />
            </View>
          ) : null}
        </TouchableOpacity>

        {photoUri && !isDraggingOver && !processing ? (
          <TouchableOpacity
            style={styles.removeBadge}
            onPress={() => void clearPhoto()}
            hitSlop={6}
            accessibilityLabel="Quitar foto de perfil"
          >
            <Ionicons name="close" size={12} color={colors.text.onPrimary} />
          </TouchableOpacity>
        ) : null}

        {Platform.OS === 'web' ? (
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileInputChange}
            style={{ display: 'none' }}
          />
        ) : null}
      </View>

      {errorMsg ? (
        <Text style={styles.errorText} numberOfLines={2}>
          {errorMsg}
        </Text>
      ) : null}
    </View>
  );
}

const createStyles = (colors: AppColors) =>
  StyleSheet.create({
    wrapper: {
      alignItems: 'center',
    },
    dropzone: {
      position: 'relative',
      overflow: 'visible',
      borderWidth: 2,
      borderColor: 'transparent',
    },
    dropzoneActive: {
      borderColor: colors.primary,
      borderStyle: 'dashed',
      transform: [{ scale: 1.03 }],
    },
    touchArea: {
      width: '100%',
      height: '100%',
      overflow: 'hidden',
    },
    photo: {
      width: '100%',
      height: '100%',
    },
    fallbackBox: {
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
    },
    fallbackNumber: {
      fontFamily: Fonts.display,
      fontSize: 36,
      lineHeight: 38,
    },
    fallbackSub: {
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 1,
    },
    dorsalMiniBadge: {
      position: 'absolute',
      left: 0,
      bottom: 0,
      paddingHorizontal: 5,
      paddingVertical: 2,
    },
    dorsalMiniText: {
      fontFamily: Fonts.display,
      fontSize: 12,
      lineHeight: 14,
    },
    cameraBadge: {
      position: 'absolute',
      right: 4,
      bottom: 4,
      width: 22,
      height: 22,
      borderRadius: 11,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    removeBadge: {
      position: 'absolute',
      top: -6,
      right: -6,
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: colors.status.error,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: colors.background.secondary,
    },
    dragOverlay: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.72)',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      padding: 4,
    },
    dragOverlayText: {
      fontFamily: Fonts.heading,
      fontSize: 11,
      textTransform: 'uppercase',
      color: colors.text.onPrimary,
      textAlign: 'center',
    },
    errorText: {
      marginTop: 4,
      maxWidth: 100,
      fontSize: 10,
      fontWeight: '600',
      color: colors.status.error,
      textAlign: 'center',
    },
  });
