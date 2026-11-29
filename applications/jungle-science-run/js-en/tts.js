// Text-to-Speech (TTS) question reader using Web Speech API
// Supports English (en-US / en) with voice selection and rate tuned for gameplay

export class TTSManager {
  constructor() {
    this.synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
    this.enabled = true;
    this.enVoice = null;
    this.currentUtterance = null;
    this.rate = 1.05; // Slightly faster so the question finishes before reaching the gate
    this.pitch = 1.0;
    this.initVoices();
  }

  initVoices() {
    if (!this.synth) return;
    const findVoice = () => {
      const voices = this.synth.getVoices();
      this.enVoice = voices.find((v) => v.lang === 'en-US' || v.lang.startsWith('en')) || null;
    };

    findVoice();
    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = findVoice;
    }
  }

  isSupported() {
    return !!this.synth;
  }

  setEnabled(val) {
    this.enabled = !!val;
    if (!this.enabled) {
      this.stop();
    }
  }

  stop() {
    if (this.synth) {
      this.synth.cancel();
      this.currentUtterance = null;
    }
  }

  /**
   * Speak text
   * @param {string} text - English text
   * @param {Object} options - { onEnd, onError, force }
   */
  speak(text, { onEnd = null, onError = null, force = false } = {}) {
    if (!this.synth) return false;
    if (!this.enabled && !force) return false;
    if (!text || !text.trim()) return false;

    // Cancel previous utterance immediately to prevent overlap
    this.stop();

    try {
      const u = new SpeechSynthesisUtterance(text.trim());
      if (this.enVoice) {
        u.voice = this.enVoice;
        u.lang = this.enVoice.lang;
      } else {
        u.lang = 'en-US';
      }

      u.rate = this.rate;
      u.pitch = this.pitch;

      u.onend = () => {
        this.currentUtterance = null;
        if (typeof onEnd === 'function') onEnd();
      };

      u.onerror = (e) => {
        this.currentUtterance = null;
        if (typeof onError === 'function') onError(e);
      };

      this.currentUtterance = u;
      this.synth.speak(u);
      return true;
    } catch (err) {
      console.warn('TTS speak error:', err);
      return false;
    }
  }

  /**
   * Read science question aloud
   * @param {Object} qObj - Question object { q, a, topic }
   * @param {boolean} includeOptions - Whether to read options as well
   */
  speakQuestion(qObj, includeOptions = false) {
    if (!qObj || !qObj.q) return;
    let text = qObj.q;
    if (includeOptions && Array.isArray(qObj.a)) {
      text += ' Option 1: ' + qObj.a[0] + '. Option 2: ' + qObj.a[1] + '. Option 3: ' + qObj.a[2];
    }
    return this.speak(text);
  }
}

export const tts = new TTSManager();
