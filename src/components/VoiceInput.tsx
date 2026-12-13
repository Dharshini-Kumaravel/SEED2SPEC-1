import React, { useRef, useState } from 'react';
import { Loader2, Mic, MicOff, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SPEECH_LANG_CODES, TRANSLATIONS, type AppLanguage } from '../i18n/translations';

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:4000/api';

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  0: SpeechRecognitionAlternative;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResult>;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void;
  languageOverride?: AppLanguage;
  compact?: boolean;
  label?: string;
}

export const VoiceInputButton: React.FC<VoiceInputButtonProps> = ({
  onTranscript,
  languageOverride,
  compact = false,
  label,
}) => {
  const { language } = useApp();
  const activeLang = languageOverride || language;
  const t = TRANSLATIONS[language];

  const [listening, setListening] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [statusError, setStatusError] = useState('');
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setListening(false);
  };

  const startVoiceCapture = async () => {
    setStatusError('');
    if (listening) {
      stopRecording();
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.lang = SPEECH_LANG_CODES[activeLang] || 'en-IN';
        rec.interimResults = false;
        rec.continuous = false;

        rec.onresult = (event) => {
          const transcripts: string[] = [];
          for (let i = 0; i < event.results.length; i += 1) {
            const item = event.results[i];
            if (item && item[0]?.transcript) {
              transcripts.push(item[0].transcript);
            }
          }
          const combined = transcripts.join(' ').trim();
          if (combined) {
            onTranscript(combined);
          }
        };

        rec.onerror = (ev) => {
          if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
            setStatusError('Microphone permission denied. Please enable mic access or type manually.');
          } else {
            setStatusError(`Speech recognition error (${ev.error}). Try again or type manually.`);
          }
          setListening(false);
        };

        rec.onend = () => {
          setListening(false);
          recognitionRef.current = null;
        };

        recognitionRef.current = rec;
        setListening(true);
        rec.start();
        return;
      } catch {
        // Fall through to MediaRecorder backend STT
      }
    }

    // Fallback: record audio and upload to backend /api/speech-to-text
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatusError('Voice capture is unavailable in this browser. Please enter text manually.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        if (blob.size === 0) return;
        setProcessing(true);
        try {
          const form = new FormData();
          form.append('audio', blob, 'voice-input.webm');
          form.append('language', activeLang);
          const res = await fetch(`${API_URL}/speech-to-text`, {
            method: 'POST',
            body: form,
          });
          const data = await res.json();
          if (!res.ok) {
            setStatusError(data.error || 'Voice transcription unavailable. Please type manually.');
          } else if (data.text) {
            onTranscript(data.text);
          }
        } catch {
          setStatusError('Could not reach backend STT service. Please type manually.');
        } finally {
          setProcessing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      setListening(true);
      recorder.start();
    } catch {
      setStatusError('Microphone access was denied or unavailable. Text input remains active.');
      setListening(false);
    }
  };

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={startVoiceCapture}
        disabled={processing}
        title={listening ? 'Stop recording' : 'Speak in your preferred language'}
        className={`inline-flex items-center gap-1.5 rounded-xl border text-xs font-bold transition ${
          compact ? 'px-2.5 py-2' : 'px-3 py-2'
        } ${
          listening
            ? 'bg-rose-600 text-white border-rose-600 animate-pulse'
            : 'bg-[#EAF3FA] text-[#176DB2] border-[#176DB2]/25 hover:bg-[#dcecf8]'
        } disabled:opacity-60`}
      >
        {processing ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : listening ? (
          <MicOff className="w-3.5 h-3.5" />
        ) : (
          <Mic className="w-3.5 h-3.5" />
        )}
        {!compact && (
          <span>
            {processing
              ? 'Transcribing...'
              : listening
              ? t.actions.listening
              : label || t.actions.speakNow}
          </span>
        )}
      </button>
      {statusError && (
        <span className="text-[11px] text-rose-600 font-medium max-w-xs">{statusError}</span>
      )}
    </div>
  );
};

export const SpeakTextButton: React.FC<{ text: string; languageOverride?: AppLanguage }> = ({
  text,
  languageOverride,
}) => {
  const { language } = useApp();
  const activeLang = languageOverride || language;
  const [speaking, setSpeaking] = useState(false);

  const handleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LANG_CODES[activeLang] || 'en-IN';
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;

  return (
    <button
      type="button"
      onClick={handleSpeak}
      title={speaking ? 'Stop reading aloud' : 'Read aloud'}
      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition ${
        speaking
          ? 'bg-[#10B99A] text-white border-[#10B99A]'
          : 'bg-white text-[#071A33] border-slate-200 hover:border-[#176DB2]'
      }`}
    >
      <Volume2 className="w-3.5 h-3.5" />
      <span>{speaking ? 'Speaking...' : 'Listen'}</span>
    </button>
  );
};
