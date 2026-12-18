import { useCallback, useEffect, useState } from 'react';
import {
  getCachedPlayerPhoto,
  getPlayerPhoto,
  removePlayerPhoto,
  savePlayerPhoto,
  subscribePlayerPhoto,
} from '../utils/playerPhotos';

/**
 * Hook para leer, guardar y eliminar la foto de perfil de un jugador o usuario.
 */
export function usePlayerPhoto(storageKey: string) {
  const initial = getCachedPlayerPhoto(storageKey);
  const [photoUri, setPhotoUri] = useState<string | null>(initial ?? null);
  const [loading, setLoading] = useState(initial === undefined);

  useEffect(() => {
    let active = true;

    const sync = () => {
      if (active) {
        setPhotoUri(getCachedPlayerPhoto(storageKey) ?? null);
      }
    };

    const unsubscribe = subscribePlayerPhoto(storageKey, sync);
    const cached = getCachedPlayerPhoto(storageKey);

    if (cached !== undefined) {
      setPhotoUri(cached);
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
      unsubscribe();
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
