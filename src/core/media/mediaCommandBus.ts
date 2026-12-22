import type { MediaCommand } from './nowPlaying';

/**
 * One place to send play / pause / next / previous, whoever asks: the phone
 * UI today, CarPlay `MPRemoteCommandCenter` (Phase 3) and the Android Auto
 * media session (Phase 4) later. The browser screen registers the handler
 * that knows which WebView is playing.
 */
export type MediaCommandHandler = (command: MediaCommand) => boolean;

let handler: MediaCommandHandler | null = null;

/** Returns an unregister function (only clears if still the same handler). */
export function setMediaCommandHandler(next: MediaCommandHandler): () => void {
  handler = next;
  return () => {
    if (handler === next) handler = null;
  };
}

/** True when a player received the command. */
export function dispatchMediaCommand(command: MediaCommand): boolean {
  return handler ? handler(command) : false;
}
