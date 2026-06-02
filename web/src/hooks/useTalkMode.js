import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchVoiceStatus, synthesizeText, transcribeBlob } from '../lib/voice-api';

const SILENCE_MS = 1200;
const MIN_SPEECH_MS = 400;
const MAX_TURN_MS = 90_000;
const SPEECH_THRESHOLD = 0.018;

/**
 * @param {{
 *   enabled: boolean;
 *   active: boolean;
 *   sessionId: string | number;
 *   initialSpeech?: string | null;
 *   onTurn: (userText: string) => Promise<string>;
 *   onUserTranscript?: (text: string) => void;
 * }} options
 */
export function useTalkMode({
  enabled,
  active,
  sessionId,
  initialSpeech = null,
  onTurn,
  onUserTranscript,
}) {
  const [phase, setPhase] = useState('idle');
  const [configured, setConfigured] = useState(null);
  const [error, setError] = useState(null);
  const [liveTranscript, setLiveTranscript] = useState('');

  const phaseRef = useRef('idle');
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const audioRef = useRef(null);
  const rafRef = useRef(null);
  const abortRef = useRef(false);
  const hasSpeechRef = useRef(false);
  const speechStartRef = useRef(0);
  const silenceStartRef = useRef(null);
  const turnStartedRef = useRef(0);
  const onTurnRef = useRef(onTurn);
  const introPlayedRef = useRef(null);

  onTurnRef.current = onTurn;

  const setPhaseSafe = (p) => {
    phaseRef.current = p;
    setPhase(p);
  };

  useEffect(() => {
    fetchVoiceStatus().then((s) => setConfigured(s.configured));
  }, []);

  const stopPlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  }, []);

  const stopListening = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (recorderRef.current?.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        /* ignore */
      }
    }
    recorderRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const playAudioBlob = useCallback(async (blob) => {
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audioRef.current = audio;
    await new Promise((resolve, reject) => {
      audio.onended = () => {
        URL.revokeObjectURL(url);
        if (audioRef.current === audio) audioRef.current = null;
        resolve();
      };
      audio.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Playback failed'));
      };
      audio.play().catch(reject);
    });
  }, []);

  const speakText = useCallback(
    async (text) => {
      const blob = await synthesizeText(text);
      if (abortRef.current) return;
      await playAudioBlob(blob);
    },
    [playAudioBlob]
  );

  const startListeningRef = useRef(null);

  const finishTurn = useCallback(async () => {
    stopListening();
    if (abortRef.current) return;

    setPhaseSafe('thinking');
    setLiveTranscript('');

    const chunks = chunksRef.current;
    chunksRef.current = [];
    if (!chunks.length) {
      setPhaseSafe('listening');
      startListeningRef.current?.();
      return;
    }

    const blob = new Blob(chunks, { type: chunks[0].type || 'audio/webm' });
    try {
      const text = await transcribeBlob(blob);
      if (abortRef.current) return;
      if (!text.trim()) {
        setPhaseSafe('listening');
        startListeningRef.current?.();
        return;
      }
      onUserTranscript?.(text);
      setLiveTranscript(text);

      const assistantText = await onTurnRef.current(text);
      if (abortRef.current) return;

      setPhaseSafe('speaking');
      await speakText(assistantText);
      if (abortRef.current || !enabled || !active) {
        setPhaseSafe('idle');
        return;
      }
      setPhaseSafe('listening');
      startListeningRef.current?.();
    } catch (e) {
      if (!abortRef.current) {
        setError(e.message);
        setPhaseSafe('error');
      }
    }
  }, [enabled, active, onUserTranscript, speakText, stopListening]);

  const monitorLevel = useCallback(
    (analyser, dataArray) => {
      const tick = () => {
        if (phaseRef.current !== 'listening' || abortRef.current) return;

        analyser.getByteTimeDomainData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i += 1) {
          const v = (dataArray[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / dataArray.length);
        const now = Date.now();

        if (rms > SPEECH_THRESHOLD) {
          if (!hasSpeechRef.current) {
            hasSpeechRef.current = true;
            speechStartRef.current = now;
          }
          silenceStartRef.current = null;
        } else if (hasSpeechRef.current) {
          if (!silenceStartRef.current) silenceStartRef.current = now;
          const silentFor = now - silenceStartRef.current;
          const spokeFor = now - speechStartRef.current;
          if (silentFor >= SILENCE_MS && spokeFor >= MIN_SPEECH_MS) {
            finishTurn();
            return;
          }
        }

        if (now - turnStartedRef.current > MAX_TURN_MS) {
          finishTurn();
          return;
        }

        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [finishTurn]
  );

  const startListening = useCallback(async () => {
    if (!configured || !enabled || !active || abortRef.current) return;
    setError(null);
    stopPlayback();
    stopListening();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (abortRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.start(250);
      recorderRef.current = recorder;

      const ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      hasSpeechRef.current = false;
      silenceStartRef.current = null;
      turnStartedRef.current = Date.now();
      setPhaseSafe('listening');

      monitorLevel(analyser, dataArray);
    } catch (e) {
      setError(e.message || 'Microphone access denied');
      setPhaseSafe('error');
    }
  }, [configured, enabled, active, monitorLevel, stopListening, stopPlayback]);

  startListeningRef.current = startListening;

  const runSession = useCallback(async () => {
    if (!configured || !enabled || !active) return;
    abortRef.current = false;
    setError(null);

    const introKey = `${sessionId}:${initialSpeech ?? ''}`;
    if (initialSpeech?.trim() && introPlayedRef.current !== introKey) {
      introPlayedRef.current = introKey;
      setPhaseSafe('speaking');
      try {
        await speakText(initialSpeech);
      } catch (e) {
        setError(e.message);
        setPhaseSafe('error');
        return;
      }
      if (abortRef.current || !enabled || !active) return;
    }

    await startListening();
  }, [configured, enabled, active, sessionId, initialSpeech, speakText, startListening]);

  useEffect(() => {
    if (!enabled || !active) {
      abortRef.current = true;
      stopPlayback();
      stopListening();
      setPhaseSafe('idle');
      setLiveTranscript('');
      return undefined;
    }

    if (configured !== true) return undefined;

    runSession();

    return () => {
      abortRef.current = true;
      stopPlayback();
      stopListening();
    };
  }, [enabled, active, configured, sessionId, runSession, stopPlayback, stopListening]);

  const bargeIn = useCallback(() => {
    if (phaseRef.current === 'speaking' || phaseRef.current === 'thinking') {
      abortRef.current = true;
      stopPlayback();
      stopListening();
      abortRef.current = false;
      if (enabled && active) startListening();
      return;
    }
    if (phaseRef.current === 'listening') {
      finishTurn();
    }
  }, [enabled, active, finishTurn, startListening, stopPlayback, stopListening]);

  return {
    phase,
    configured,
    error,
    liveTranscript,
    bargeIn,
  };
}
