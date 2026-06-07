import { useState, useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import * as Location from 'expo-location';

export type LocationState = {
  latitude: number | null;
  longitude: number | null;
  error: string | null;
  loading: boolean;
};

export function useLocation(): LocationState {
  const [state, setState] = useState<LocationState>({
    latitude: null,
    longitude: null,
    error: null,
    loading: true,
  });

  const locationSubscription = useRef<Location.LocationSubscription | null>(
    null
  );

  const startTracking = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        setState((s) => ({
          ...s,
          loading: false,
          error: 'Permissão de localização negada. O app precisa de acesso para rastrear sua posição.',
        }));
        return;
      }

      // Evita múltiplas inscrições
      if (locationSubscription.current) {
        return;
      }

      locationSubscription.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 10000,
          distanceInterval: 0,
        },
        (location) => {
          setState({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            error: null,
            loading: false,
          });
        }
      );
    } catch (_) {
      setState((s) => ({
        ...s,
        loading: false,
        error: 'Erro ao tentar obter a localização.',
      }));
    }
  };

  const stopTracking = () => {
    if (locationSubscription.current) {
      locationSubscription.current.remove();
      locationSubscription.current = null;
    }
  };

  useEffect(() => {
    startTracking();

    const subscription = AppState.addEventListener(
      'change',
      (nextAppState: AppStateStatus) => {
        if (nextAppState === 'active') {
          startTracking();
        } else if (nextAppState === 'background' || nextAppState === 'inactive') {
          stopTracking();
        }
      }
    );

    return () => {
      stopTracking();
      subscription.remove();
    };
  }, []);

  return state;
}


