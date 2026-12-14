import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/store/AppStore';
import type { AudioAttachment, Message } from '@/types';
import { Icon, Txt } from './Txt';

interface MessageBubbleProps {
  message: Message;
  outgoing: boolean;
  senderName?: string;
  senderColor?: string;
  avatar?: React.ReactNode;
  showAvatarSlot?: boolean;
  showSender?: boolean;
  tail?: boolean;
  gap?: number;
  onImagePress?: () => void;
  onVideoPress?: () => void;
  onFilePress?: () => void;
  /** Long-press (mobile) or right-click (web) opens the message actions menu. */
  onLongPress?: () => void;
}

const FILE_META: Record<string, { icon: React.ComponentProps<typeof Icon>['name']; color: string }> = {
  pdf: { icon: 'document-text', color: '#E5533D' },
  doc: { icon: 'document-text', color: '#3B7DD8' },
  sheet: { icon: 'grid-outline', color: '#2E9E5B' },
  ppt: { icon: 'albums-outline', color: '#E07B39' },
  img: { icon: 'image-outline', color: '#7B5BB5' },
  other: { icon: 'document-outline', color: '#657786' },
};

/**
 * Reusable Telegram-style message bubble.
 * Handles text, photo + caption and file attachments in one component.
 */
export function MessageBubble({
  message,
  outgoing,
  senderName,
  senderColor,
  avatar,
  showAvatarSlot,
  showSender,
  tail,
  gap = 3,
  onImagePress,
  onVideoPress,
  onFilePress,
  onLongPress,
}: MessageBubbleProps) {
  const theme = useTheme();
  const bubbleRef = useRef<React.ComponentRef<typeof Pressable>>(null);
  const metaColor = theme.colors.bubbleMeta;
  const isRead = message.status === 'read';

  useEffect(() => {
    if (Platform.OS !== 'web' || !onLongPress) return;
    const node = bubbleRef.current as unknown as HTMLElement | null;
    if (!node?.addEventListener) return;
    const handler = (event: Event) => {
      event.preventDefault();
      onLongPress();
    };
    node.addEventListener('contextmenu', handler);
    return () => node.removeEventListener('contextmenu', handler);
  }, [onLongPress]);

  const meta = (
    <View style={styles.meta}>
      <Txt size={11} color={metaColor}>
        {message.time}
      </Txt>
      {outgoing ? (
        <Icon
          name={isRead ? 'checkmark-done' : 'checkmark'}
          size={15}
          color={isRead ? theme.colors.accent : metaColor}
          style={{ marginLeft: 2 }}
        />
      ) : null}
    </View>
  );

  const fileInfo = message.file ? FILE_META[message.file.kind] ?? FILE_META.doc : undefined;

  return (
    <View
      style={[
        styles.row,
        {
          justifyContent: outgoing ? 'flex-end' : 'flex-start',
          marginTop: gap,
        },
      ]}
    >
      {showAvatarSlot ? (
        <View style={styles.avatarSlot}>{avatar}</View>
      ) : null}
      <Pressable
        ref={bubbleRef}
        onLongPress={onLongPress}
        delayLongPress={320}
        style={[
          styles.bubble,
          {
            backgroundColor: outgoing ? theme.colors.bubbleOut : theme.colors.bubbleIn,
            borderBottomRightRadius: outgoing && tail ? 4 : 14,
            borderBottomLeftRadius: !outgoing && tail ? 4 : 14,
            shadowColor: theme.colors.bubbleShadow,
          },
        ]}
      >
        {showSender && senderName ? (
          <Txt size={13.5} weight="600" color={senderColor ?? theme.colors.accent} style={{ marginBottom: 2 }}>
            {senderName}
          </Txt>
        ) : null}

        {message.replyTo ? (
          <View
            style={[
              styles.reply,
              {
                borderLeftColor: theme.colors.accent,
                backgroundColor: theme.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.045)',
              },
            ]}
          >
            <Txt size={12.5} weight="600" color={theme.colors.accent} numberOfLines={1}>
              {message.replyTo.senderName}
            </Txt>
            <Txt size={12.5} color={theme.colors.textSecondary} numberOfLines={2} style={{ marginTop: 1 }}>
              {message.replyTo.preview}
            </Txt>
          </View>
        ) : null}

        {message.image ? (
          <Pressable onPress={onImagePress} disabled={!onImagePress}>
            <Image source={message.image} style={styles.image} />
            <View style={styles.imageMeta}>{meta}</View>
          </Pressable>
        ) : null}

        {message.video ? (
          <Pressable onPress={onVideoPress} disabled={!onVideoPress}>
            {message.video.photo ? (
              <Image source={message.video.photo} style={styles.image} />
            ) : (
              <View style={[styles.image, { backgroundColor: '#00000055' }]} />
            )}
            <View style={styles.playBadge}>
              <Icon name="play" size={20} color="#FFFFFF" style={{ marginLeft: 2 }} />
            </View>
            <View style={styles.imageMeta}>{meta}</View>
            <View style={styles.videoDuration}>
              <Icon name="videocam" size={12} color="#FFFFFF" />
              <Txt size={11} color="#FFFFFF" style={{ marginLeft: 3 }}>
                {message.video.duration}
              </Txt>
            </View>
          </Pressable>
        ) : null}

        {message.audio ? (
          <AudioMessage id={message.id} audio={message.audio} />
        ) : null}

        {message.file && fileInfo ? (
          <Pressable onPress={onFilePress} disabled={!onFilePress} style={styles.fileRow}>
            <View style={[styles.fileIcon, { backgroundColor: fileInfo.color }]}>
              <Icon name={fileInfo.icon} size={22} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Txt size={14.5} weight="500" numberOfLines={1}>
                {message.file.name}
              </Txt>
              <Txt size={12} color={theme.colors.textSecondary}>
                {message.file.size} ·{' '}
                {message.file.name.split('.').pop()?.toUpperCase() ?? message.file.kind.toUpperCase()}
              </Txt>
            </View>
            <Icon name="download-outline" size={20} color={theme.colors.textSecondary} />
          </Pressable>
        ) : null}

        {message.text || message.caption ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <Txt
              scalable
              size={15.5}
              color={theme.colors.bubbleText}
              style={{ flexShrink: 1, marginRight: 8, marginTop: message.image ? 4 : 0 }}
            >
              {message.text ?? message.caption}
            </Txt>
            {!message.image ? meta : null}
          </View>
        ) : null}

        {!message.text && !message.caption && !message.image && !message.video ? meta : null}
      </Pressable>
    </View>
  );
}

const DEFAULT_BARS = [7, 12, 17, 9, 15, 20, 11, 7, 14, 18, 10, 16, 8, 13, 19, 9, 7, 12];

const activeAudioPlayers = new Map<string, () => void>();

function parseDurationSec(duration: string, durationSec?: number): number {
  if (typeof durationSec === 'number' && durationSec > 0) return durationSec;
  const parts = duration.split(':').map((p) => Number(p));
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return Math.max(1, parts[0] * 60 + parts[1]);
  }
  return 12;
}

function formatDurationSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

function AudioMessage({ id, audio }: { id: string; audio: AudioAttachment }) {
  const theme = useTheme();
  const bars = audio.waveform && audio.waveform.length > 0 ? audio.waveform : DEFAULT_BARS;
  const totalSec = parseDurationSec(audio.duration, audio.durationSec);

  const [playing, setPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const elapsedRef = useRef(0);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const pausePlayback = useCallback((reset = false) => {
    stopTimer();
    if (audioElRef.current) {
      audioElRef.current.pause();
      if (reset) audioElRef.current.currentTime = 0;
    }
    if (reset) {
      elapsedRef.current = 0;
      setElapsedSec(0);
    }
    setPlaying(false);
    activeAudioPlayers.delete(id);
  }, [id, stopTimer]);

  useEffect(() => {
    if (
      Platform.OS !== 'web' ||
      !audio.uri ||
      typeof window === 'undefined' ||
      typeof window.Audio === 'undefined'
    ) {
      return;
    }
    const element = new window.Audio(audio.uri);
    element.onended = () => pausePlayback(true);
    audioElRef.current = element;
    return () => {
      element.pause();
      element.onended = null;
      if (audioElRef.current === element) audioElRef.current = null;
    };
  }, [audio.uri, id, pausePlayback]);

  useEffect(() => {
    return () => {
      stopTimer();
      activeAudioPlayers.delete(id);
    };
  }, [id, stopTimer]);

  const startSimulatedPlayback = () => {
    stopTimer();
    const startAt = elapsedRef.current >= totalSec ? 0 : elapsedRef.current;
    elapsedRef.current = startAt;
    setElapsedSec(startAt);
    let next = startAt;
    timerRef.current = setInterval(() => {
      next += 0.065;
      if (next >= totalSec) {
        pausePlayback(true);
        return;
      }
      elapsedRef.current = next;
      setElapsedSec(next);
    }, 65);
  };

  const togglePlay = () => {
    if (playing) {
      pausePlayback(false);
      return;
    }

    activeAudioPlayers.forEach((pause, activeId) => {
      if (activeId !== id) pause();
    });
    activeAudioPlayers.set(id, () => pausePlayback(false));
    setPlaying(true);

    if (
      Platform.OS === 'web' &&
      audio.uri &&
      typeof window !== 'undefined' &&
      typeof window.Audio !== 'undefined'
    ) {
      const el = audioElRef.current;
      if (!el) {
        startSimulatedPlayback();
        return;
      }
      if (elapsedRef.current > 0 && elapsedRef.current < totalSec) {
        el.currentTime = elapsedRef.current;
      }
      el.play()
        .then(() => {
          stopTimer();
          timerRef.current = setInterval(() => {
            if (!audioElRef.current) return;
            const cur = audioElRef.current.currentTime;
            elapsedRef.current = cur;
            setElapsedSec(cur);
          }, 65);
        })
        .catch(() => {
          startSimulatedPlayback();
        });
      return;
    }

    startSimulatedPlayback();
  };

  const seekTo = (barIndex: number) => {
    const ratio = (barIndex + 1) / bars.length;
    const target = Math.min(totalSec, ratio * totalSec);
    elapsedRef.current = target;
    setElapsedSec(target);
    if (audioElRef.current) {
      audioElRef.current.currentTime = target;
    }
    if (playing && !audioElRef.current) {
      startSimulatedPlayback();
    }
  };

  const progress = totalSec > 0 ? Math.min(1, elapsedSec / totalSec) : 0;
  const activeBars = playing || elapsedSec > 0 ? Math.round(progress * bars.length) : 0;
  const displayTime =
    playing || elapsedSec > 0
      ? `${formatDurationSec(elapsedSec)} / ${audio.duration}`
      : audio.duration;

  return (
    <View style={styles.audioRow}>
      <Pressable
        onPress={togglePlay}
        accessibilityRole="button"
        accessibilityLabel={playing ? 'Pause voice message' : 'Play voice message'}
        style={({ pressed }) => [
          styles.audioPlay,
          { backgroundColor: theme.colors.accent, opacity: pressed ? 0.85 : 1 },
        ]}
      >
        <Icon
          name={playing ? 'pause' : 'play'}
          size={16}
          color="#FFFFFF"
          style={playing ? undefined : { marginLeft: 2 }}
        />
      </Pressable>
      <View style={{ flex: 1, marginLeft: 10 }}>
        {!audio.voice && audio.title ? (
          <Txt size={12.5} weight="600" numberOfLines={1} style={{ marginBottom: 3 }}>
            {audio.title}
          </Txt>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', height: 22 }}>
          {bars.map((height, index) => (
            <Pressable
              key={index}
              onPress={() => seekTo(index)}
              hitSlop={4}
              style={{ paddingVertical: 2 }}
            >
              <View
                style={{
                  width: 2.5,
                  height,
                  borderRadius: 1.5,
                  marginRight: 2.5,
                  backgroundColor:
                    index < activeBars ? theme.colors.accent : theme.colors.textTertiary,
                  opacity: index < activeBars ? 1 : 0.55,
                }}
              />
            </Pressable>
          ))}
        </View>
        <Txt
          size={11}
          color={theme.colors.textSecondary}
          style={{ marginTop: 2, fontVariant: ['tabular-nums'] }}
        >
          {displayTime}
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 8 },
  avatarSlot: { width: 34, alignItems: 'center', paddingBottom: 2 },
  bubble: {
    maxWidth: '78%',
    borderRadius: 14,
    paddingHorizontal: 9,
    paddingVertical: 6,
    shadowOpacity: 0.35,
    shadowRadius: 1.2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  meta: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', marginLeft: 'auto' },
  image: { width: 232, height: 164, borderRadius: 9, backgroundColor: '#00000022' },
  reply: {
    borderLeftWidth: 2.5,
    borderRadius: 5,
    paddingHorizontal: 7,
    paddingVertical: 3,
    marginBottom: 4,
    maxWidth: 236,
  },
  playBadge: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 48,
    height: 48,
    marginTop: -24,
    marginLeft: -24,
    borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoDuration: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.42)',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  audioRow: { flexDirection: 'row', alignItems: 'center', width: 236, paddingVertical: 4 },
  audioPlay: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageMeta: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.42)',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  fileRow: { flexDirection: 'row', alignItems: 'center', width: 236, paddingVertical: 3 },
  fileIcon: {
    width: 42,
    height: 42,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
