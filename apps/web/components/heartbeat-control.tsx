"use client";

import { useEffect, useRef, useState } from "react";

type HeartbeatControlProps = {
  labels: {
    enable: string;
    disable: string;
    on: string;
    off: string;
  };
};

const HEARTBEAT_INTERVAL_MS = 1480;

export function HeartbeatControl({ labels }: HeartbeatControlProps) {
  const [enabled, setEnabled] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const heartbeatTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopHeartbeat = async () => {
    if (heartbeatTimerRef.current) {
      clearInterval(heartbeatTimerRef.current);
      heartbeatTimerRef.current = null;
    }

    const currentContext = audioContextRef.current;
    audioContextRef.current = null;

    if (currentContext && currentContext.state !== "closed") {
      await currentContext.close();
    }
  };

  const playPulse = (
    context: AudioContext,
    startAt: number,
    volume: number,
    duration: number,
  ) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const lowPass = context.createBiquadFilter();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(62, startAt);
    oscillator.frequency.exponentialRampToValueAtTime(44, startAt + duration);

    lowPass.type = "lowpass";
    lowPass.frequency.setValueAtTime(120, startAt);
    lowPass.Q.setValueAtTime(0.7, startAt);

    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

    oscillator.connect(lowPass);
    lowPass.connect(gain);
    gain.connect(context.destination);

    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.02);
  };

  const scheduleBeat = (context: AudioContext) => {
    const now = context.currentTime + 0.03;
    playPulse(context, now, 0.032, 0.13);
    playPulse(context, now + 0.19, 0.022, 0.11);
  };

  const startHeartbeat = async () => {
    const AudioContextClass =
      window.AudioContext ??
      (
        window as typeof window & {
          webkitAudioContext?: typeof AudioContext;
        }
      ).webkitAudioContext;

    if (!AudioContextClass) {
      return;
    }

    const context = new AudioContextClass();
    audioContextRef.current = context;
    await context.resume();
    scheduleBeat(context);

    heartbeatTimerRef.current = setInterval(() => {
      if (context.state === "running") {
        scheduleBeat(context);
      }
    }, HEARTBEAT_INTERVAL_MS);
  };

  const toggleHeartbeat = async () => {
    if (enabled) {
      setEnabled(false);
      await stopHeartbeat();
      return;
    }

    await startHeartbeat();
    setEnabled(true);
  };

  useEffect(() => {
    return () => {
      void stopHeartbeat();
    };
  }, []);

  return (
    <button
      type="button"
      className="heartbeat-control"
      aria-pressed={enabled}
      aria-label={enabled ? labels.disable : labels.enable}
      onClick={() => void toggleHeartbeat()}
    >
      <span className={`heartbeat-mark${enabled ? " is-active" : ""}`} aria-hidden="true">
        <span />
        <span />
      </span>
      <span className="heartbeat-label">{enabled ? labels.on : labels.off}</span>
    </button>
  );
}
