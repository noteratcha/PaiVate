import { useEffect, useRef } from 'react';
import { dispatchMediaCommand } from '../core/media/mediaCommandBus';
import { buildSessionSnapshot, findRecentById } from '../core/media/mediaSession';
import {
  MEDIA_COMMANDS,
  MediaCommand,
  RecentMediaItem,
} from '../core/media/nowPlaying';
import {
  onMediaSessionCommand,
  publishMediaSession,
} from '../services/mediaSessionBridge';
import { useNowPlayingStore } from '../store/useNowPlayingStore';

function isMediaCommand(value: string): value is MediaCommand {
  return (MEDIA_COMMANDS as readonly string[]).includes(value);
}

/**
 * Connects the shared "now playing" store to the Android media session
 * (Android Auto, lock screen, Bluetooth). Subscribes to the store directly:
 * React does not render while the app is in the background.
 */
export function useMediaSessionSync(options: {
  enabled: boolean;
  onPlayRecent: (item: RecentMediaItem) => void;
}): void {
  const { enabled, onPlayRecent } = options;
  const onPlayRecentRef = useRef(onPlayRecent);
  onPlayRecentRef.current = onPlayRecent;

  useEffect(() => {
    const publish = () => {
      const { current, recent } = useNowPlayingStore.getState();
      publishMediaSession(buildSessionSnapshot(current, recent, enabled));
    };
    publish();
    return useNowPlayingStore.subscribe(publish);
  }, [enabled]);

  useEffect(
    () =>
      onMediaSessionCommand(({ command, id }) => {
        const { current, recent } = useNowPlayingStore.getState();
        if (command === 'playRecent') {
          const item = findRecentById(recent, id);
          if (item) onPlayRecentRef.current(item);
          return;
        }
        // The car must never control (or reveal) a Private player.
        if (isMediaCommand(command) && !current?.isPrivate) {
          dispatchMediaCommand(command);
        }
      }),
    []
  );
}
