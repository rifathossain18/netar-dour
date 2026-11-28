// Spoken Bengali voice-overs disabled per user request; instrumental SFX in folkAudio remains active.

export type VoiceActionKind =
  | 'start'
  | 'jump'
  | 'hit'
  | 'catch_chor'
  | 'catch_lathi'
  | 'near_miss'
  | 'traffic_alert'
  | 'captured'
  | 'victory';

class SilentVoiceController {
  public setMuted(_muted: boolean) {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  public trigger(_action: VoiceActionKind, _priority = false, _customPhrase?: string): string | null {
    return null;
  }

  public dispose() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }
}

export const voiceController = new SilentVoiceController();
