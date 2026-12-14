import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/store/AppStore';
import type { AudioAttachment } from '@/types';
import { IconButton } from './IconButton';
import { Icon, Txt } from './Txt';

interface ComposerProps {
  onSend: (text: string) => void;
  onAttach?: () => void;
  onVoice?: (audio: AudioAttachment) => void;
  placeholder?: string;
  replyTo?: { senderName: string; preview: string } | null;
  onCancelReply?: () => void;
}

const DEFAULT_WAVEFORM = [7, 12, 17, 9, 15, 20, 11, 7, 14, 18, 10, 16, 8, 13, 19, 9, 7, 12];
const LIVE_BAR_COUNT = 16;
const EMOJIS = [
  '😀', '😃', '😄', '😁', '😊', '😍', '🥰', '😘',
  '😎', '🤩', '🥳', '😂', '🤣', '🙂', '😉', '😇',
  '🤗', '🤔', '🤨', '😐', '😌', '😔', '😢', '😭',
  '😤', '😠', '😱', '🥺', '🤯', '😴', '🤒', '🤮',
  '👍', '👎', '👏', '🙌', '🙏', '🤝', '💪', '👌',
  '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍',
  '🔥', '✨', '🎉', '🎊', '💯', '✅', '⭐', '🌟',
  '📱', '💻', '📷', '🎥', '🎵', '📎', '📁', '💬',
];

function formatSeconds(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

function buildWaveform(samples: number[]): number[] {
  if (samples.length === 0) return DEFAULT_WAVEFORM;
  const out: number[] = [];
  for (let i = 0; i < 18; i++) {
    const idx = Math.min(samples.length - 1, Math.floor((i / 18) * samples.length));
    const v = samples[idx];
    out.push(Math.max(5, Math.min(20, Math.round(5 + v * 15))));
  }
  return out;
}

export function Composer({
  onSend,
  onAttach,
  onVoice,
  placeholder = 'Message',
  replyTo,
  onCancelReply,
}: ComposerProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [recording, setRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [liveBars, setLiveBars] = useState<number[]>(() => Array(LIVE_BAR_COUNT).fill(6));
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);

  const [pulse] = useState(() => new Animated.Value(1));
  const recordingRef = useRef(false);
  const cancelledRef = useRef(false);
  const startTimeRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const levelTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const levelsRef = useRef<number[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const mimeTypeRef = useRef<string>('audio/webm');
  const audioCtxRef = useRef<{ close?: () => Promise<void> } | null>(null);

  const canSend = text.trim().length > 0;

  const cleanupMedia = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (levelTimerRef.current) {
      clearInterval(levelTimerRef.current);
      levelTimerRef.current = null;
    }
    if (audioCtxRef.current?.close) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      recordingRef.current = false;
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      cleanupMedia();
    };
  }, [cleanupMedia]);

  useEffect(() => {
    if (!recording) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.3,
          duration: 550,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 550,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [recording, pulse]);

  const startRecording = async () => {
    if (recordingRef.current) return;
    cancelledRef.current = false;
    recordingRef.current = true;
    startTimeRef.current = Date.now();
    levelsRef.current = [];
    chunksRef.current = [];
    setElapsedSec(0);
    setLiveBars(Array(LIVE_BAR_COUNT).fill(6));
    setRecording(true);

    timerRef.current = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 250);

    let analyser: AnalyserNode | null = null;
    let dataArray: Uint8Array<ArrayBuffer> | null = null;

    if (
      Platform.OS === 'web' &&
      typeof navigator !== 'undefined' &&
      navigator.mediaDevices?.getUserMedia
    ) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelledRef.current || !recordingRef.current) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;

        if (typeof MediaRecorder !== 'undefined') {
          const preferred = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
          const supported = preferred.find((type) => MediaRecorder.isTypeSupported?.(type));
          mimeTypeRef.current = supported ?? 'audio/webm';
          const recorder = supported
            ? new MediaRecorder(stream, { mimeType: supported })
            : new MediaRecorder(stream);
          recorder.ondataavailable = (event) => {
            if (event.data && event.data.size > 0) chunksRef.current.push(event.data);
          };
          recorder.start(150);
          mediaRecorderRef.current = recorder;
        }

        const AudioCtx =
          typeof window !== 'undefined'
            ? (window.AudioContext ||
                (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)
            : undefined;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          dataArray = new Uint8Array(analyser.frequencyBinCount);
        }
      } catch {
        // Microphone denied or unavailable — keep interactive timer & simulated bars.
      }
    }

    if (!recordingRef.current || cancelledRef.current) return;

    let step = 0;
    levelTimerRef.current = setInterval(() => {
      step += 1;
      let level = 0.25 + Math.abs(Math.sin(step * 0.55)) * 0.55;
      if (analyser && dataArray) {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
        const avg = sum / (dataArray.length * 255);
        level = Math.min(1, Math.max(0.08, avg * 2.4));
      }
      levelsRef.current.push(level);
      const barHeight = Math.max(4, Math.min(20, Math.round(4 + level * 16)));
      setLiveBars((prev) => [...prev.slice(1), barHeight]);
    }, 85);
  };

  const finishRecording = (sendResult: boolean) => {
    if (!recordingRef.current) return;
    recordingRef.current = false;
    cancelledRef.current = !sendResult;

    const totalSec = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    const waveform = buildWaveform(levelsRef.current);
    const recorder = mediaRecorderRef.current;
    mediaRecorderRef.current = null;

    setRecording(false);
    setElapsedSec(0);

    if (sendResult && recorder && recorder.state !== 'inactive') {
      recorder.onstop = () => {
        let uri: string | undefined;
        try {
          if (chunksRef.current.length > 0 && typeof URL !== 'undefined') {
            const blob = new Blob(chunksRef.current, { type: mimeTypeRef.current });
            uri = URL.createObjectURL(blob);
          }
        } catch {
          uri = undefined;
        }
        chunksRef.current = [];
        cleanupMedia();
        onVoice?.({
          title: 'Voice message',
          duration: formatSeconds(totalSec),
          durationSec: totalSec,
          voice: true,
          uri,
          waveform,
        });
      };
      try {
        recorder.stop();
      } catch {
        cleanupMedia();
        onVoice?.({
          title: 'Voice message',
          duration: formatSeconds(totalSec),
          durationSec: totalSec,
          voice: true,
          waveform,
        });
      }
      return;
    }

    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = () => {
        chunksRef.current = [];
        cleanupMedia();
      };
      try {
        recorder.stop();
      } catch {
        cleanupMedia();
      }
    } else {
      cleanupMedia();
    }

    if (sendResult) {
      onVoice?.({
        title: 'Voice message',
        duration: formatSeconds(totalSec),
        durationSec: totalSec,
        voice: true,
        waveform,
      });
    }
  };

  const submit = () => {
    const value = text.trim();
    if (!value) return;
    onSend(value);
    setText('');
    setEmojiPickerOpen(false);
    Keyboard.dismiss();
  };

  const insertEmoji = (emoji: string) => {
    setText((current) => `${current}${current && !/\s$/.test(current) ? ' ' : ''}${emoji}`);
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.bar,
          borderTopColor: theme.colors.divider,
          paddingBottom: Math.max(insets.bottom, 6) + 2,
        },
      ]}
    >
      {replyTo ? (
        <View
          style={[
            styles.replyBar,
            { backgroundColor: theme.colors.surfaceAlt, borderColor: theme.colors.divider },
          ]}
        >
          <View style={[styles.replyLine, { backgroundColor: theme.colors.accent }]} />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Txt size={13} weight="600" color={theme.colors.accent} numberOfLines={1}>
              {replyTo.senderName}
            </Txt>
            <Txt size={12.5} color={theme.colors.textSecondary} numberOfLines={1} style={{ marginTop: 1 }}>
              {replyTo.preview}
            </Txt>
          </View>
          <IconButton
            name="close"
            size={20}
            color={theme.colors.textSecondary}
            onPress={onCancelReply}
            accessibilityLabel="Cancel reply"
          />
        </View>
      ) : null}

      {emojiPickerOpen && !recording ? (
        <View
          style={[
            styles.emojiPicker,
            { backgroundColor: theme.colors.bar, borderBottomColor: theme.colors.divider },
          ]}
        >
          <View style={styles.emojiPickerHeader}>
            <Txt size={13} weight="600" color={theme.colors.textSecondary}>
              Emoji
            </Txt>
            <Pressable
              onPress={() => setEmojiPickerOpen(false)}
              accessibilityRole="button"
              accessibilityLabel="Close emoji picker"
              hitSlop={8}
            >
              <Icon name="close" size={18} color={theme.colors.textSecondary} />
            </Pressable>
          </View>
          <ScrollView
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.emojiGrid}
            style={styles.emojiScroll}
          >
            {EMOJIS.map((emoji) => (
              <Pressable
                key={emoji}
                onPress={() => insertEmoji(emoji)}
                accessibilityRole="button"
                accessibilityLabel={`Insert ${emoji}`}
                style={({ pressed }) => [
                  styles.emojiButton,
                  { backgroundColor: pressed ? theme.colors.surfacePressed : 'transparent' },
                ]}
              >
                <Txt size={26}>{emoji}</Txt>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}

      {recording ? (
        <View style={styles.recordRow}>
          <View style={styles.recordLeft}>
            <Animated.View
              style={[
                styles.recordDot,
                { backgroundColor: theme.colors.danger, opacity: pulse },
              ]}
            />
            <Txt
              size={15}
              weight="600"
              style={{ marginLeft: 8, minWidth: 42, fontVariant: ['tabular-nums'] }}
            >
              {formatSeconds(elapsedSec)}
            </Txt>
          </View>

          <View style={styles.liveWave}>
            {liveBars.map((height, idx) => (
              <View
                key={idx}
                style={{
                  width: 2.5,
                  height,
                  borderRadius: 1.5,
                  marginHorizontal: 1.5,
                  backgroundColor: theme.colors.accent,
                  opacity: 0.75,
                }}
              />
            ))}
          </View>

          <Pressable
            onPress={() => finishRecording(false)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Cancel recording"
            style={({ pressed }) => [styles.cancelBtn, { opacity: pressed ? 0.65 : 1 }]}
          >
            <Icon name="trash-outline" size={18} color={theme.colors.danger} />
            <Txt size={14} weight="500" color={theme.colors.danger} style={{ marginLeft: 4 }}>
              Cancel
            </Txt>
          </Pressable>

          <Pressable
            onPress={() => finishRecording(true)}
            accessibilityRole="button"
            accessibilityLabel="Send voice message"
            android_ripple={{ color: 'rgba(255,255,255,0.25)', borderless: true, radius: 24 }}
            style={({ pressed }) => [
              styles.sendButton,
              { backgroundColor: theme.colors.accent, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Icon name="send" size={19} color="#FFFFFF" style={{ marginLeft: 2, marginTop: 1 }} />
          </Pressable>
        </View>
      ) : (
        <View style={styles.row}>
          <IconButton name="attach" size={24} onPress={onAttach} accessibilityLabel="Attach" />
          <View style={[styles.field, { backgroundColor: theme.colors.searchBg }]}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder={placeholder}
              placeholderTextColor={theme.colors.textTertiary}
              multiline
              allowFontScaling={false}
              style={[
                styles.input,
                {
                  color: theme.colors.text,
                  fontSize: 16 * theme.textScale,
                  lineHeight: Math.round(21 * theme.textScale),
                },
              ]}
              onFocus={() => setEmojiPickerOpen(false)}
            />
            <Pressable
              hitSlop={6}
              onPress={() => setEmojiPickerOpen((open) => !open)}
              accessibilityRole="button"
              accessibilityLabel={emojiPickerOpen ? 'Close emoji picker' : 'Open emoji picker'}
            >
              <Icon name="happy-outline" size={22} color={theme.colors.textTertiary} style={styles.emoji} />
            </Pressable>
          </View>

          {canSend ? (
            <Pressable
              onPress={submit}
              accessibilityLabel="Send message"
              android_ripple={{ color: 'rgba(255,255,255,0.25)', borderless: true, radius: 24 }}
              style={({ pressed }) => [
                styles.sendButton,
                { backgroundColor: theme.colors.accent, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Icon name="send" size={19} color="#FFFFFF" style={{ marginLeft: 2, marginTop: 1 }} />
            </Pressable>
          ) : (
            <View style={styles.actions}>
              <IconButton
                name="mic-outline"
                size={24}
                onPress={startRecording}
                accessibilityLabel="Record voice message"
                style={styles.smallAction}
              />
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 4,
  },
  recordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 42,
    paddingLeft: 14,
    paddingRight: 4,
  },
  recordLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recordDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  liveWave: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 28,
    marginHorizontal: 8,
    overflow: 'hidden',
  },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    height: 38,
  },
  replyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 58,
    marginBottom: 5,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  emojiPicker: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 10,
    paddingTop: 8,
  },
  emojiPickerHeader: {
    height: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  emojiScroll: {
    maxHeight: 190,
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingVertical: 4,
  },
  emojiButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  replyLine: { width: 3, alignSelf: 'stretch', borderRadius: 2 },
  field: {
    flex: 1,
    minHeight: 42,
    maxHeight: 132,
    borderRadius: 21,
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingLeft: 14,
    paddingRight: 8,
    marginHorizontal: 2,
  },
  input: {
    flex: 1,
    paddingTop: Platform.OS === 'web' ? 10 : 9,
    paddingBottom: Platform.OS === 'web' ? 10 : 8,
    maxHeight: 120,
  },
  emoji: { paddingBottom: 10, paddingLeft: 4 },
  sendButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 3,
    marginBottom: 1,
  },
  actions: { flexDirection: 'row', alignItems: 'center' },
  smallAction: { width: 36, height: 42 },
});
