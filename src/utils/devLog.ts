import Constants from 'expo-constants';
import { NativeModules } from 'react-native';

/**
 * Development-only diagnostics. Logs to the Metro console and, if a log sink
 * is running on the dev machine (port 8099, POST /log), forwards the line
 * there too so it can be read without copying from the terminal.
 * Compiled out of production builds via `__DEV__`.
 */

function resolveDevHost(): string | null {
  const candidates: Array<string | null | undefined> = [
    Constants.expoConfig?.hostUri,
    Constants.expoGoConfig?.debuggerHost,
  ];
  const sourceCode: unknown = NativeModules.SourceCode;
  if (typeof sourceCode === 'object' && sourceCode !== null) {
    const scriptURL: unknown = (sourceCode as Record<string, unknown>).scriptURL;
    if (typeof scriptURL === 'string') {
      candidates.push(scriptURL.replace(/^[a-z]+:\/\//i, ''));
    }
  }
  for (const candidate of candidates) {
    if (candidate) {
      const host = candidate.split('/')[0].split(':')[0];
      if (host) return host;
    }
  }
  return null;
}

const devHost = __DEV__ ? resolveDevHost() : null;

// Forwarding stops after the first failed request (sink not running), so the
// Metro console is not flooded and no HTTP request is made per log line.
// Reload the app after starting the sink to re-enable forwarding.
let sinkEnabled = devHost !== null;

export function devLog(tag: string, message: string): void {
  if (!__DEV__) return;
  const line = `[PaiVate][${tag}] ${message}`;
  console.log(line);
  if (!devHost || !sinkEnabled) return;
  void fetch(`http://${devHost}:8099/log`, { method: 'POST', body: line }).catch(
    (error: unknown) => {
      if (!sinkEnabled) return;
      sinkEnabled = false;
      console.log(
        `[PaiVate][devLog] sink unreachable at ${devHost}:8099 (${String(error)}) — forwarding disabled until reload`
      );
    }
  );
}

if (__DEV__) {
  devLog('App', `devLog ready, host=${devHost ?? 'none'}`);
}
