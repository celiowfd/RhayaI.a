export const VOICE_LOCALE = 'pt-BR';

export interface MockAsrInput {
  type?: unknown;
  text?: unknown;
}

export class MockAsrAdapter {
  name: string;

  constructor() {
    this.name = 'mock-asr-pt-br';
  }

  transcribe(input: MockAsrInput) {
    if (!input || input.type !== 'mock-audio') throw new Error('mock_audio_required');
    return {
      locale: VOICE_LOCALE,
      text: typeof input.text === 'string' ? input.text : '',
      provider: this.name,
      captured: false as const
    };
  }
}

export class MockTtsAdapter {
  name: string;

  constructor() {
    this.name = 'mock-tts-pt-br';
  }

  synthesize(text: unknown) {
    if (typeof text !== 'string' || !text.trim()) throw new Error('text_required');
    return {
      locale: VOICE_LOCALE,
      text,
      provider: this.name,
      audio: null,
      generated: false as const
    };
  }
}
