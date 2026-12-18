import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

const STORAGE_PREFIX = '@ligaapp/player_photo:';
const MAX_DIMENSION = 400;
const JPEG_QUALITY = 0.82;

const memoryCache = new Map<string, string | null>();
const listeners = new Map<string, Set<() => void>>();

function notify(key: string) {
  listeners.get(key)?.forEach((cb) => cb());
}

export async function getPlayerPhoto(storageKey: string): Promise<string | null> {
  if (memoryCache.has(storageKey)) {
    return memoryCache.get(storageKey) ?? null;
  }
  try {
    const value = await AsyncStorage.getItem(`${STORAGE_PREFIX}${storageKey}`);
    memoryCache.set(storageKey, value);
    return value;
  } catch {
    return null;
  }
}

export async function savePlayerPhoto(storageKey: string, uri: string): Promise<void> {
  memoryCache.set(storageKey, uri);
  notify(storageKey);
  try {
    await AsyncStorage.setItem(`${STORAGE_PREFIX}${storageKey}`, uri);
  } catch {
    // Si falla el almacenamiento persistente (p.ej. cuota), se mantiene en memoria.
  }
}

export async function removePlayerPhoto(storageKey: string): Promise<void> {
  memoryCache.set(storageKey, null);
  notify(storageKey);
  try {
    await AsyncStorage.removeItem(`${STORAGE_PREFIX}${storageKey}`);
  } catch {
    // Ignorar error de borrado.
  }
}

export function usePlayerPhoto(storageKey: string) {
  const [photoUri, setPhotoUri] = useState<string | null>(() =>
    memoryCache.get(storageKey) ?? null,
  );
  const [loading, setLoading] = useState(!memoryCache.has(storageKey));

  useEffect(() => {
    let active = true;

    const sync = () => {
      if (active) {
        setPhotoUri(memoryCache.get(storageKey) ?? null);
      }
    };

    if (!listeners.has(storageKey)) {
      listeners.set(storageKey, new Set());
    }
    listeners.get(storageKey)!.add(sync);

    if (memoryCache.has(storageKey)) {
      setPhotoUri(memoryCache.get(storageKey) ?? null);
      setLoading(false);
    } else {
      setLoading(true);
      getPlayerPhoto(storageKey).then((value) => {
        if (active) {
          setPhotoUri(value);
          setLoading(false);
        }
      });
    }

    return () => {
      active = false;
      listeners.get(storageKey)?.delete(sync);
    };
  }, [storageKey]);

  const setPhoto = useCallback(
    async (uri: string) => {
      await savePlayerPhoto(storageKey, uri);
    },
    [storageKey],
  );

  const clearPhoto = useCallback(async () => {
    await removePlayerPhoto(storageKey);
  }, [storageKey]);

  return { photoUri, loading, setPhoto, clearPhoto };
}

/**
 * Lee un archivo de imagen en web y lo redimensiona a un máximo de 400px
 * para almacenarlo de forma ligera como Data URL.
 */
export function readAndResizeImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    return Promise.reject(new Error('El archivo debe ser una imagen (PNG, JPG, WebP...).'));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('Imagen vacía.'));
        return;
      }

      if (typeof document === 'undefined' || typeof window === 'undefined') {
        resolve(dataUrl);
        return;
      }

      const img = new window.Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const { width, height } = img;
        if (!width || !height) {
          resolve(dataUrl);
          return;
        }

        const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));
        const targetW = Math.max(1, Math.round(width * scale));
        const targetH = Math.max(1, Math.round(height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        ctx.drawImage(img, 0, 0, targetW, targetH);
        try {
          resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY));
        } catch {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
