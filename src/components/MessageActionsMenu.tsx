import React, { useMemo, useState } from 'react';
import { useApp } from '@/store/AppStore';
import type { Message } from '@/types';
import { resolveChat } from '@/utils/chat';
import { copyText } from '@/utils/files';
import { ConfirmDialog } from './ConfirmDialog';
import { MenuSheet, type MenuAction } from './MenuSheet';

interface MessageActionsMenuProps {
  visible: boolean;
  onClose: () => void;
  message: Message | null;
  chatId: string;
  chatTitle?: string;
  /** Username used to build a t.me message link. */
  username?: string;
  onReply: (message: Message) => void;
  /** Channels are read-only in this demo, so replies are hidden there. */
  allowReply?: boolean;
}

type Mode = 'actions' | 'forward';
type Confirm = 'delete' | 'report' | null;

function friendlyPreview(message: Message): string {
  if (message.text) return message.text;
  if (message.caption) return message.caption;
  if (message.image) return 'Photo';
  if (message.video) return 'Video';
  if (message.audio) return 'Voice message';
  if (message.file) return `File — ${message.file.name}`;
  return 'Message';
}

function attachmentExtra(message: Message): Partial<Message> {
  const extra: Partial<Message> = {};
  if (message.image) {
    extra.image = message.image;
    if (message.caption) extra.caption = message.caption;
  }
  if (message.video) extra.video = message.video;
  if (message.audio) extra.audio = message.audio;
  if (message.file) extra.file = message.file;
  return extra;
}

/**
 * Right-click / long-press actions for a single message: reply, copy, copy
 * message link, forward, report and delete. Works on web and native.
 */
export function MessageActionsMenu({
  visible,
  onClose,
  message,
  chatId,
  chatTitle,
  username,
  onReply,
  allowReply = true,
}: MessageActionsMenuProps) {
  const { state, deleteMessage, sendMessage, showToast } = useApp();
  const [mode, setMode] = useState<Mode>('actions');
  const [confirm, setConfirm] = useState<Confirm>(null);

  const forwardTargets = useMemo(
    () =>
      state.chats
        .filter((chat) => chat.id !== chatId && chat.kind !== 'channel')
        .map((chat) => ({ chat, display: resolveChat(chat, state.contacts, state.groups, state.channels) }))
        .slice(0, 10),
    [state.chats, state.contacts, state.groups, state.channels, chatId],
  );

  const close = () => {
    setMode('actions');
    onClose();
  };

  const link = message
    ? username
      ? `https://t.me/${username.replace(/^@/, '')}/${message.id}`
      : `https://t.me/c/${chatId}/${message.id}`
    : '';

  const copy = async (value: string, label: string) => {
    const ok = await copyText(value);
    showToast(ok ? label : 'Could not copy to the clipboard.');
  };

  const doForward = (targetId: string, targetTitle: string) => {
    if (!message) return;
    const extra = attachmentExtra(message);
    const text = message.text ?? message.caption ?? '';
    sendMessage(targetId, text, extra);
    close();
    showToast(`Forwarded to ${targetTitle}`);
  };

  const actions: MenuAction[] = [];
  if (message) {
    if (allowReply) {
      actions.push({
        key: 'reply',
        label: 'Reply',
        icon: 'arrow-undo-outline',
        onPress: () => {
          onReply(message);
          close();
        },
      });
    }

    if (message.text || message.caption) {
      actions.push({
        key: 'copy',
        label: 'Copy Text',
        icon: 'copy-outline',
        onPress: () => {
          close();
          void copy(message.text ?? message.caption ?? '', 'Message copied');
        },
      });
    }

    actions.push({
      key: 'link',
      label: 'Copy Message Link',
      icon: 'link-outline',
      onPress: () => {
        close();
        void copy(link, 'Message link copied');
      },
    });

    actions.push({
      key: 'forward',
      label: 'Forward',
      icon: 'arrow-redo-outline',
      keepOpen: true,
      onPress: () => setMode('forward'),
    });

    actions.push({
      key: 'report',
      label: 'Report',
      icon: 'flag-outline',
      destructive: true,
      onPress: () => {
        onClose();
        setConfirm('report');
      },
    });

    if (message.senderId === 'me') {
      actions.push({
        key: 'delete',
        label: 'Delete',
        icon: 'trash-outline',
        destructive: true,
        onPress: () => {
          onClose();
          setConfirm('delete');
        },
      });
    }
  }

  const forwardActions: MenuAction[] = forwardTargets.map(({ chat, display }) => ({
    key: chat.id,
    label: display.title,
    icon:
      chat.kind === 'group'
        ? ('people-outline' as const)
        : chat.kind === 'channel'
          ? ('megaphone-outline' as const)
          : ('person-outline' as const),
    onPress: () => doForward(chat.id, display.title),
  }));

  return (
    <>
      <MenuSheet
        visible={visible && mode === 'actions'}
        onClose={close}
        title={chatTitle}
        subtitle={message ? friendlyPreview(message).slice(0, 60) : undefined}
        actions={actions}
      />

      <MenuSheet
        visible={visible && mode === 'forward'}
        onClose={close}
        title="Forward to"
        actions={
          forwardActions.length
            ? forwardActions
            : [
                {
                  key: 'empty',
                  label: 'No other chats yet',
                  onPress: close,
                },
              ]
        }
      />

      <ConfirmDialog
        visible={confirm !== null}
        title={confirm === 'delete' ? 'Delete message' : 'Report message'}
        message={
          confirm === 'delete'
            ? 'This message will be removed for everyone in this demo chat.'
            : 'Report this message to the moderators? This is simulated locally.'
        }
        confirmLabel={confirm === 'delete' ? 'Delete' : 'Report'}
        destructive
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const action = confirm;
          setConfirm(null);
          if (action === 'delete' && message) {
            deleteMessage(chatId, message.id);
            showToast('Message deleted');
          } else if (action === 'report') {
            showToast('Message reported');
          }
        }}
      />
    </>
  );
}
