import { NativeModule, requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';
import type { CastVideo } from '../core/media/castVideo';

/**
 * JS side of modules/paivate-cast (Android). iOS has AirPlay in the player
 * itself; in Expo Go there is no native module and casting is hidden.
 */
export type CastCommand = 'play' | 'pause' | 'back' | 'forward' | 'stop';

export interface CastStateEvent {
  state: 'idle' | 'connecting' | 'connected' | 'error';
  reason: string;
  deviceName: string;
  isPlaying: boolean;
}

type CastEvents = {
  onCastState: (event: CastStateEvent) => void;
};

declare class PaiVateCast extends NativeModule<CastEvents> {
  cast(video: CastVideo): Promise<boolean>;
  command(command: CastCommand): Promise<void>;
}

const native =
  Platform.OS === 'android'
    ? requireOptionalNativeModule<PaiVateCast>('PaiVateCast')
    : null;

export const isCastSupported = native !== null;

/** False when the phone has no Google Play services. */
export async function castVideo(video: CastVideo): Promise<boolean> {
  if (!native) return false;
  try {
    return await native.cast(video);
  } catch {
    return false;
  }
}

export function sendCastCommand(command: CastCommand): void {
  native?.command(command).catch(() => undefined);
}

export function onCastState(listener: (event: CastStateEvent) => void): () => void {
  if (!native) return () => undefined;
  const subscription = native.addListener('onCastState', listener);
  return () => subscription.remove();
}
