import { Capacitor, registerPlugin } from '@capacitor/core';
import type { AxleId, RidePreset, ValveAction } from '../types/suspension';

interface VoiceCommandPluginInterface {
  listen(): Promise<{ transcript: string }>;
  stop(): Promise<void>;
}

const NativeVoiceCommand = registerPlugin<VoiceCommandPluginInterface>('VoiceCommand');

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
}

interface BrowserSpeechRecognitionResult {
  readonly length: number;
  [index: number]: BrowserSpeechRecognitionAlternative;
}

interface BrowserSpeechRecognitionEvent {
  results: {
    readonly length: number;
    [index: number]: BrowserSpeechRecognitionResult;
  };
}

interface BrowserSpeechRecognitionErrorEvent {
  error: string;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

let activeBrowserRecognition: BrowserSpeechRecognition | null = null;

export type ParsedVoiceAction =
  | { kind: 'stop'; label: string }
  | { kind: 'group'; scope: 'all' | AxleId; action: ValveAction; label: string }
  | { kind: 'preset'; preset: RidePreset; label: string };

export function parseVoiceSuspensionCommand(
  rawTranscript: string,
  presets: RidePreset[]
): ParsedVoiceAction | null {
  const text = rawTranscript
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text) return null;

  // 1. Master Emergency Stop
  if (
    /\b(stop|halt|cancel|hold|freeze|all off|turn off|shut off)\b/.test(text)
  ) {
    return { kind: 'stop', label: 'All Valves Off' };
  }

  // 2. Match saved preset names if spoken
  for (const preset of presets) {
    const cleanPreset = preset.name.toLowerCase().trim();
    if (cleanPreset && text.includes(cleanPreset)) {
      return { kind: 'preset', preset, label: `Preset: ${preset.name}` };
    }
  }

  const wantsUp = /\b(up|raise|lift|higher|inflate|pump|air up|rise)\b/.test(text);
  const wantsDown = /\b(down|lower|drop|deflate|slam|dump|air out|sink)\b/.test(
    text
  );

  if (!wantsUp && !wantsDown) {
    return null;
  }

  const action: ValveAction = wantsUp ? 'inflate' : 'deflate';
  const actionWord = wantsUp ? 'Raise' : 'Lower';

  const mentionsFront = /\b(front|nose|hood|forward)\b/.test(text);
  const mentionsRear = /\b(rear|back|tail|trunk)\b/.test(text);
  const mentionsAll = /\b(all|car|truck|vehicle|both|every)\b/.test(text);

  if (mentionsFront && !mentionsRear) {
    return {
      kind: 'group',
      scope: 'front',
      action,
      label: `${actionWord} Front Axle`,
    };
  }

  if (mentionsRear && !mentionsFront) {
    return {
      kind: 'group',
      scope: 'rear',
      action,
      label: `${actionWord} Rear Axle`,
    };
  }

  if (mentionsAll || (mentionsFront && mentionsRear) || wantsUp || wantsDown) {
    return {
      kind: 'group',
      scope: 'all',
      action,
      label: `${actionWord} All 4 Wheels`,
    };
  }

  return null;
}

export function isVoiceRecognitionSupported(): boolean {
  if (Capacitor.isNativePlatform()) {
    return true;
  }
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export async function listenForVoiceCommand(): Promise<string> {
  if (Capacitor.isNativePlatform()) {
    const result = await NativeVoiceCommand.listen();
    return result.transcript;
  }

  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!SpeechCtor) {
    throw new Error(
      'Browser voice recognition unavailable — use Chrome/Edge or the AirNano Android APK.'
    );
  }

  if (activeBrowserRecognition) {
    try {
      activeBrowserRecognition.abort();
    } catch {
      // ignore
    }
    activeBrowserRecognition = null;
  }

  return new Promise<string>((resolve, reject) => {
    const recognition = new SpeechCtor();
    activeBrowserRecognition = recognition;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    recognition.continuous = false;

    let settled = false;

    recognition.onresult = (event) => {
      if (settled) return;
      settled = true;
      activeBrowserRecognition = null;
      const first = event.results?.[0]?.[0]?.transcript?.trim() ?? '';
      if (first) {
        resolve(first);
      } else {
        reject(new Error('No speech recognized'));
      }
    };

    recognition.onerror = (event) => {
      if (settled) return;
      settled = true;
      activeBrowserRecognition = null;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        reject(new Error('Microphone permission denied'));
      } else if (event.error === 'no-speech') {
        reject(new Error('No speech detected'));
      } else {
        reject(new Error(`Voice error: ${event.error}`));
      }
    };

    recognition.onend = () => {
      if (!settled) {
        settled = true;
        activeBrowserRecognition = null;
        reject(new Error('No speech detected'));
      }
    };

    recognition.start();
  });
}

export async function stopVoiceRecognition(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await NativeVoiceCommand.stop().catch(() => {});
    return;
  }
  if (activeBrowserRecognition) {
    try {
      activeBrowserRecognition.stop();
    } catch {
      // ignore
    }
    activeBrowserRecognition = null;
  }
}
