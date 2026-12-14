import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { useApp } from '@/store/AppStore';
import { ConfirmDialog } from './ConfirmDialog';
import { MenuSheet, type MenuAction } from './MenuSheet';

type ChatKind = 'private' | 'group' | 'channel';
type PendingAction = 'clear' | 'delete' | 'leave' | null;

interface ChatActionsMenuProps {
  visible: boolean;
  onClose: () => void;
  kind: ChatKind;
  /** Chat id used by messages, mute, pin and delete actions. */
  chatId: string;
  /** Contact, group or channel id behind the conversation. */
  refId: string;
  title?: string;
  subtitle?: string;
  onOpenInfo: () => void;
}

/**
 * The per-conversation "⋮" menu. Mirrors the Telegram actions for private
 * chats, groups and channels and works on native and web.
 */
export function ChatActionsMenu({
  visible,
  onClose,
  kind,
  chatId,
  refId,
  title,
  subtitle,
  onOpenInfo,
}: ChatActionsMenuProps) {
  const router = useRouter();
  const {
    state,
    toggleMute,
    clearHistory,
    deleteChat,
    leaveGroup,
    leaveChannel,
    showToast,
  } = useApp();
  const [pending, setPending] = useState<PendingAction>(null);

  const chat = state.chats.find((c) => c.id === chatId);
  const muted =
    chat?.muted ?? (state.notifications[chatId] === false || state.notifications[refId] === false);

  const closeAnd = (fn: () => void) => () => {
    onClose();
    fn();
  };

  const actions: MenuAction[] = [];

  if (kind === 'private') {
    actions.push(
      {
        key: 'info',
        label: 'View profile',
        icon: 'person-outline' as const,
        onPress: closeAnd(onOpenInfo),
      },
      {
        key: 'media',
        label: 'Shared media',
        icon: 'images-outline' as const,
        onPress: closeAnd(() => router.push(`/media/${chatId}` as never)),
      },
    );
  } else if (kind === 'group') {
    actions.push(
      {
        key: 'info',
        label: 'Group info',
        icon: 'information-circle-outline' as const,
        onPress: closeAnd(onOpenInfo),
      },
      {
        key: 'media',
        label: 'Shared media',
        icon: 'images-outline' as const,
        onPress: closeAnd(() => router.push(`/media/${chatId}` as never)),
      },
    );
  } else {
    actions.push({
      key: 'info',
      label: 'Channel info',
      icon: 'information-circle-outline' as const,
      onPress: closeAnd(onOpenInfo),
    });
  }

  actions.push({
    key: 'mute',
    label: muted ? 'Unmute' : 'Mute',
    icon: muted ? ('notifications-outline' as const) : ('notifications-off-outline' as const),
    onPress: closeAnd(() => {
      toggleMute(chatId);
      showToast(muted ? 'Notifications enabled' : 'Notifications muted');
    }),
  });

  if (kind !== 'channel') {
    actions.push({
      key: 'clear',
      label: 'Clear history',
      icon: 'time-outline' as const,
      onPress: closeAnd(() => setPending('clear')),
    });
  }

  if (kind === 'private') {
    actions.push({
      key: 'delete',
      label: 'Delete chat',
      icon: 'trash-outline' as const,
      destructive: true,
      onPress: closeAnd(() => setPending('delete')),
    });
  } else {
    actions.push({
      key: 'leave',
      label: kind === 'group' ? 'Leave group' : 'Leave channel',
      icon: 'exit-outline' as const,
      destructive: true,
      onPress: closeAnd(() => setPending('leave')),
    });
  }

  return (
    <>
      <MenuSheet
        visible={visible}
        onClose={onClose}
        title={title}
        subtitle={subtitle}
        actions={actions}
      />

      <ConfirmDialog
        visible={pending !== null}
        title={
          pending === 'clear'
            ? 'Clear history'
            : pending === 'delete'
              ? 'Delete chat'
              : pending === 'leave'
                ? kind === 'group'
                  ? 'Leave group'
                  : 'Leave channel'
                : ''
        }
        message={
          pending === 'clear'
            ? 'All messages in this conversation will be removed from this device.'
            : pending === 'delete'
              ? `The conversation with ${title ?? 'this contact'} will be removed from your chat list.`
              : pending === 'leave'
                ? kind === 'group'
                  ? `You will stop receiving messages from ${title ?? 'this group'}.`
                  : `You will stop following ${title ?? 'this channel'}.`
                : ''
        }
        confirmLabel={
          pending === 'clear' ? 'Clear' : pending === 'delete' ? 'Delete' : pending === 'leave' ? 'Leave' : 'OK'
        }
        destructive
        onCancel={() => setPending(null)}
        onConfirm={() => {
          const action = pending;
          setPending(null);
          if (action === 'clear') {
            clearHistory(chatId);
            showToast('History cleared');
          } else if (action === 'delete') {
            deleteChat(chatId);
            showToast('Chat deleted');
            router.replace('/chats');
          } else if (action === 'leave' && kind === 'group') {
            leaveGroup(refId);
            showToast('You left the group');
            router.replace('/chats');
          } else if (action === 'leave' && kind === 'channel') {
            leaveChannel(refId);
            showToast('You left the channel');
            router.replace('/chats');
          }
        }}
      />
    </>
  );
}
