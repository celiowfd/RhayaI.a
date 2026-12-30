export const VOICE_LOCALE = 'pt-BR';

export class MockAsrAdapter {
  constructor() { this.name = 'mock-asr-pt-br'; }
  transcribe(input) {
    if (!input || input.type !== 'mock-audio') throw new Error('mock_audio_required');
    return { locale: VOICE_LOCALE, text: input.text ?? '', provider: this.name, captured: false };
  }
}

export class MockTtsAdapter {
  constructor() { this.name = 'mock-tts-pt-br'; }
  synthesize(text) {
    if (typeof text !== 'string' || !text.trim()) throw new Error('text_required');
    return { locale: VOICE_LOCALE, text, provider: this.name, audio: null, generated: false };
  }
}
