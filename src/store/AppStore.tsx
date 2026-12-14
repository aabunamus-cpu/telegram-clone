import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import { Platform } from 'react-native';
import { channels, chats, contacts, groups, media, messages, sharedFiles, sharedLinks, user } from '@/data/seed';
import { createTheme, type Theme } from '@/theme/palette';
import type {
  Appearance,
  Chat,
  Channel,
  ChannelPost,
  Contact,
  Group,
  MediaItem,
  Message,
  SharedFile,
  SharedLink,
  User,
} from '@/types';

export interface PhoneState {
  country: string;
  flag: string;
  dialCode: string;
  number: string;
}

interface State {
  signedIn: boolean;
  verified: boolean;
  phone: PhoneState;
  user: User;
  contacts: Contact[];
  groups: Group[];
  channels: Channel[];
  chats: Chat[];
  messages: Record<string, Message[]>;
  media: MediaItem[];
  files: SharedFile[];
  links: SharedLink[];
  appearance: Appearance;
  notifications: Record<string, boolean>;
  draftMemberIds: string[];
  draftGroupName: string;
  toast: string | null;
}

const initialState: State = {
  signedIn: false,
  verified: false,
  phone: {
    country: 'United States',
    flag: '🇺🇸',
    dialCode: '+1',
    number: '202 555 0143',
  },
  user,
  contacts,
  groups,
  channels,
  chats,
  messages,
  media,
  files: sharedFiles,
  links: sharedLinks,
  appearance: { mode: 'light', accent: 'blue', textScale: 1 },
  notifications: { c_maya: true, g_trip: false, ch_tech: true },
  draftMemberIds: [],
  draftGroupName: '',
  toast: null,
};

const SESSION_KEY = 'telegram-clone-demo-signed-in';

/**
 * The app has no backend and no async storage, so a hard reload resets the
 * demo data. We still keep the signed-in flag for the browser session so a
 * refresh at /chats does not bounce the user back to the welcome screen.
 */
function restoreSession(state: State): State {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      if (window.sessionStorage.getItem(SESSION_KEY) === '1') {
        return { ...state, signedIn: true, verified: true };
      }
    }
  } catch {
    // Private mode / storage disabled: fall back to the default state.
  }
  return state;
}

type Action =
  | { type: 'SET_COUNTRY'; country: string; flag: string; dialCode: string }
  | { type: 'SET_NUMBER'; number: string }
  | { type: 'SIGN_IN' }
  | { type: 'SIGN_OUT' }
  | { type: 'MARK_READ'; chatId: string }
  | { type: 'SEND_MESSAGE'; chatId: string; message: Message; preview: string }
  | { type: 'MARK_MESSAGE_READ'; chatId: string; messageId: string }
  | { type: 'ADD_CHAT'; chat: Chat }
  | { type: 'ADD_PHONE_CONTACT'; contact: Contact; chat: Chat }
  | { type: 'CREATE_GROUP'; group: Group; chat: Chat }
  | { type: 'CREATE_CHANNEL'; channel: Channel; chat: Chat }
  | { type: 'TOGGLE_REACTION'; channelId: string; postId: string; emoji: string }
  | { type: 'SET_APPEARANCE'; patch: Partial<Appearance> }
  | { type: 'UPDATE_USER'; patch: Partial<User> }
  | { type: 'UPDATE_GROUP'; groupId: string; patch: Partial<Group> }
  | { type: 'UPDATE_CHANNEL'; channelId: string; patch: Partial<Channel> }
  | { type: 'DELETE_MESSAGE'; chatId: string; messageId: string }
  | { type: 'TOGGLE_NOTIFICATIONS'; id: string }
  | { type: 'TOGGLE_PIN'; chatId: string }
  | { type: 'TOGGLE_MUTE'; id: string }
  | { type: 'DELETE_CHAT'; chatId: string }
  | { type: 'CLEAR_HISTORY'; chatId: string }
  | { type: 'LEAVE_GROUP'; groupId: string }
  | { type: 'LEAVE_CHANNEL'; channelId: string }
  | { type: 'SET_DRAFT_MEMBERS'; ids: string[] }
  | { type: 'SET_DRAFT_NAME'; name: string }
  | { type: 'RESET_DRAFT' }
  | { type: 'SHOW_TOAST'; message: string }
  | { type: 'HIDE_TOAST' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_COUNTRY':
      return {
        ...state,
        phone: {
          ...state.phone,
          country: action.country,
          flag: action.flag,
          dialCode: action.dialCode,
        },
      };
    case 'SET_NUMBER':
      return { ...state, phone: { ...state.phone, number: action.number } };
    case 'SIGN_IN':
      return { ...state, signedIn: true, verified: true };
    case 'SIGN_OUT':
      return {
        ...state,
        signedIn: false,
        verified: false,
        appearance: { mode: 'light', accent: 'blue', textScale: 1 },
        draftMemberIds: [],
        draftGroupName: '',
      };
    case 'MARK_READ':
      return {
        ...state,
        chats: state.chats.map((c) => (c.id === action.chatId ? { ...c, unread: 0 } : c)),
      };
    case 'ADD_CHAT':
      if (state.chats.some((c) => c.id === action.chat.id)) return state;
      return { ...state, chats: [action.chat, ...state.chats] };
    case 'ADD_PHONE_CONTACT':
      if (state.contacts.some((contact) => contact.id === action.contact.id)) return state;
      return {
        ...state,
        contacts: [action.contact, ...state.contacts],
        chats: [action.chat, ...state.chats],
        messages: { ...state.messages, [action.contact.id]: [] },
      };
    case 'SEND_MESSAGE': {
      const thread = state.messages[action.chatId] ?? [];
      const existing = state.chats.find((c) => c.id === action.chatId);
      const preview =
        existing?.kind === 'group' ? `You: ${action.preview}` : action.preview;
      const updatedChat: Chat = existing
        ? { ...existing, preview, time: action.message.time, unread: 0 }
        : {
            id: action.chatId,
            kind: 'private',
            refId: action.chatId,
            preview,
            time: action.message.time,
          };
      return {
        ...state,
        messages: {
          ...state.messages,
          [action.chatId]: [...thread, action.message],
        },
        chats: [updatedChat, ...state.chats.filter((c) => c.id !== action.chatId)],
      };
    }
    case 'MARK_MESSAGE_READ':
      return {
        ...state,
        messages: {
          ...state.messages,
          [action.chatId]: (state.messages[action.chatId] ?? []).map((m) =>
            m.id === action.messageId ? { ...m, status: 'read' } : m,
          ),
        },
      };
    case 'CREATE_GROUP':
      return {
        ...state,
        groups: [action.group, ...state.groups],
        chats: [action.chat, ...state.chats],
        messages: { ...state.messages, [action.group.id]: [] },
        draftMemberIds: [],
        draftGroupName: '',
      };
    case 'CREATE_CHANNEL':
      return {
        ...state,
        channels: [action.channel, ...state.channels],
        chats: [action.chat, ...state.chats],
        draftMemberIds: [],
        draftGroupName: '',
      };
    case 'TOGGLE_REACTION':
      return {
        ...state,
        channels: state.channels.map((ch) => {
          if (ch.id !== action.channelId) return ch;
          return {
            ...ch,
            posts: ch.posts.map((post: ChannelPost) => {
              if (post.id !== action.postId) return post;
              const found = post.reactions.find((r) => r.emoji === action.emoji);
              const reactions = found
                ? post.reactions.map((r) =>
                    r.emoji === action.emoji
                      ? {
                          ...r,
                          active: !r.active,
                          count: Math.max(0, r.count + (r.active ? -1 : 1)),
                        }
                      : r,
                  )
                : [...post.reactions, { emoji: action.emoji, count: 1, active: true }];
              return { ...post, reactions };
            }),
          };
        }),
      };
    case 'SET_APPEARANCE':
      return { ...state, appearance: { ...state.appearance, ...action.patch } };
    case 'UPDATE_USER':
      return { ...state, user: { ...state.user, ...action.patch } };
    case 'UPDATE_GROUP':
      return {
        ...state,
        groups: state.groups.map((group) =>
          group.id === action.groupId ? { ...group, ...action.patch } : group,
        ),
      };
    case 'UPDATE_CHANNEL':
      return {
        ...state,
        channels: state.channels.map((channel) =>
          channel.id === action.channelId ? { ...channel, ...action.patch } : channel,
        ),
      };
    case 'DELETE_MESSAGE': {
      const thread = state.messages[action.chatId] ?? [];
      const remaining = thread.filter((m) => m.id !== action.messageId);
      const last = remaining[remaining.length - 1];
      return {
        ...state,
        messages: { ...state.messages, [action.chatId]: remaining },
        chats: state.chats.map((c) =>
          c.id === action.chatId
            ? {
                ...c,
                preview:
                  last?.text ??
                  last?.caption ??
                  (last?.image
                    ? '📷 Photo'
                    : last?.video
                      ? '📹 Video'
                      : last?.audio
                        ? '🎤 Voice message'
                        : last?.file
                          ? '📎 File'
                          : 'No messages'),
              }
            : c,
        ),
      };
    }
    case 'TOGGLE_NOTIFICATIONS': {
      const enabled = !(state.notifications[action.id] ?? true);
      return {
        ...state,
        chats: state.chats.map((c) => (c.id === action.id ? { ...c, muted: !enabled } : c)),
        notifications: {
          ...state.notifications,
          [action.id]: enabled,
        },
      };
    }
    case 'TOGGLE_PIN':
      return {
        ...state,
        chats: state.chats.map((c) =>
          c.id === action.chatId ? { ...c, pinned: !c.pinned } : c,
        ),
      };
    case 'TOGGLE_MUTE': {
      const chat = state.chats.find((c) => c.id === action.id);
      const wasMuted = chat ? !!chat.muted : state.notifications[action.id] === false;
      const muted = !wasMuted;
      return {
        ...state,
        chats: state.chats.map((c) => (c.id === action.id ? { ...c, muted } : c)),
        notifications: { ...state.notifications, [action.id]: !muted },
      };
    }
    case 'DELETE_CHAT': {
      const messages = { ...state.messages };
      delete messages[action.chatId];
      return {
        ...state,
        chats: state.chats.filter((c) => c.id !== action.chatId),
        messages,
      };
    }
    case 'CLEAR_HISTORY': {
      const existing = state.chats.find((c) => c.id === action.chatId);
      return {
        ...state,
        messages: { ...state.messages, [action.chatId]: [] },
        chats: existing
          ? state.chats.map((c) =>
              c.id === action.chatId ? { ...c, preview: 'No messages', unread: 0 } : c,
            )
          : state.chats,
      };
    }
    case 'LEAVE_GROUP': {
      const messages = { ...state.messages };
      delete messages[action.groupId];
      return {
        ...state,
        groups: state.groups.filter((g) => g.id !== action.groupId),
        chats: state.chats.filter((c) => c.id !== action.groupId),
        messages,
      };
    }
    case 'LEAVE_CHANNEL':
      return {
        ...state,
        channels: state.channels.filter((c) => c.id !== action.channelId),
        chats: state.chats.filter((c) => c.id !== action.channelId),
      };
    case 'SET_DRAFT_MEMBERS':
      return { ...state, draftMemberIds: action.ids };
    case 'SET_DRAFT_NAME':
      return { ...state, draftGroupName: action.name };
    case 'RESET_DRAFT':
      return { ...state, draftMemberIds: [], draftGroupName: '' };
    case 'SHOW_TOAST':
      return { ...state, toast: action.message };
    case 'HIDE_TOAST':
      return { ...state, toast: null };
    default:
      return state;
  }
}

interface AppContextValue {
  state: State;
  theme: Theme;
  dispatch: React.Dispatch<Action>;
  setCountry: (country: string, flag: string, dialCode: string) => void;
  setNumber: (number: string) => void;
  signIn: () => void;
  signOut: () => void;
  markRead: (chatId: string) => void;
  sendMessage: (chatId: string, text: string, extra?: Partial<Message>) => void;
  ensurePrivateChat: (contactId: string) => void;
  togglePin: (chatId: string) => void;
  toggleMute: (id: string) => void;
  deleteChat: (chatId: string) => void;
  clearHistory: (chatId: string) => void;
  deleteMessage: (chatId: string, messageId: string) => void;
  updateUser: (patch: Partial<User>) => void;
  updateGroup: (groupId: string, patch: Partial<Group>) => void;
  updateChannel: (channelId: string, patch: Partial<Channel>) => void;
  showToast: (message: string) => void;
  createGroup: (name: string, memberIds: string[], photo?: MediaItem['photo']) => string;
  createChannel: (name: string, about: string, photo?: MediaItem['photo']) => string;
  toggleReaction: (channelId: string, postId: string, emoji: string) => void;
  leaveGroup: (groupId: string) => void;
  leaveChannel: (channelId: string) => void;
  setAppearance: (patch: Partial<Appearance>) => void;
  toggleNotifications: (id: string) => void;
  setDraftMembers: (ids: string[]) => void;
  setDraftName: (name: string) => void;
  resetDraft: () => void;
  getContact: (id: string) => Contact | undefined;
  getGroup: (id: string) => Group | undefined;
  getChannel: (id: string) => Channel | undefined;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState, restoreSession);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    try {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        if (state.signedIn) window.sessionStorage.setItem(SESSION_KEY, '1');
        else window.sessionStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore storage failures; the app still works for this session.
    }
  }, [state.signedIn]);

  const theme = useMemo(() => createTheme(state.appearance), [state.appearance]);

  const setCountry = useCallback((country: string, flag: string, dialCode: string) => {
    dispatch({ type: 'SET_COUNTRY', country, flag, dialCode });
  }, []);
  const setNumber = useCallback((number: string) => {
    dispatch({ type: 'SET_NUMBER', number });
  }, []);
  const signIn = useCallback(() => dispatch({ type: 'SIGN_IN' }), []);
  const signOut = useCallback(() => dispatch({ type: 'SIGN_OUT' }), []);
  const markRead = useCallback((chatId: string) => dispatch({ type: 'MARK_READ', chatId }), []);

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

  const showToast = useCallback((message: string) => {
    dispatch({ type: 'SHOW_TOAST', message });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => dispatch({ type: 'HIDE_TOAST' }), 2400);
  }, []);

  const togglePin = useCallback((chatId: string) => dispatch({ type: 'TOGGLE_PIN', chatId }), []);
  const toggleMute = useCallback((id: string) => dispatch({ type: 'TOGGLE_MUTE', id }), []);
  const deleteChat = useCallback((chatId: string) => dispatch({ type: 'DELETE_CHAT', chatId }), []);
  const clearHistory = useCallback((chatId: string) => dispatch({ type: 'CLEAR_HISTORY', chatId }), []);
  const deleteMessage = useCallback(
    (chatId: string, messageId: string) => dispatch({ type: 'DELETE_MESSAGE', chatId, messageId }),
    [],
  );
  const updateUser = useCallback((patch: Partial<User>) => dispatch({ type: 'UPDATE_USER', patch }), []);
  const updateGroup = useCallback(
    (groupId: string, patch: Partial<Group>) =>
      dispatch({ type: 'UPDATE_GROUP', groupId, patch }),
    [],
  );
  const updateChannel = useCallback(
    (channelId: string, patch: Partial<Channel>) =>
      dispatch({ type: 'UPDATE_CHANNEL', channelId, patch }),
    [],
  );

  const sendMessage = useCallback((chatId: string, text: string, extra?: Partial<Message>) => {
    const message: Message = {
      id: `m_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      senderId: 'me',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
      status: 'sent',
      ...extra,
    };
    dispatch({
      type: 'SEND_MESSAGE',
      chatId,
      message,
      preview:
        text.trim() ||
        (extra?.video
          ? '📹 Video'
          : extra?.audio
            ? '🎤 Voice message'
            : extra?.image
              ? '📷 Photo'
              : extra?.file
                ? '📎 File'
                : ''),
    });
    const timer = setTimeout(() => {
      dispatch({ type: 'MARK_MESSAGE_READ', chatId, messageId: message.id });
    }, 1100);
    timers.current.push(timer);
  }, []);

  const ensurePrivateChat = useCallback(
    (contactId: string) => {
      const existing = state.chats.find((c) => c.kind === 'private' && c.refId === contactId);
      if (existing) {
        dispatch({ type: 'MARK_READ', chatId: existing.id });
        return;
      }
      const thread = state.messages[contactId] ?? [];
      const last = thread[thread.length - 1];
      dispatch({
        type: 'ADD_CHAT',
        chat: {
          id: contactId,
          kind: 'private',
          refId: contactId,
          preview: last?.text ?? last?.caption ?? 'Start a conversation',
          time: last?.time ?? 'now',
        },
      });
    },
    [state.chats, state.messages],
  );

  const createGroup = useCallback((name: string, memberIds: string[], photo?: MediaItem['photo']) => {
    const id = `g_${Date.now()}`;
    const group: Group = {
      id,
      name: name.trim() || 'New Group',
      about: 'New group created in the local prototype.',
      photo,
      color: '#8774E1',
      members: [
        ...memberIds.map((contactId) => ({ contactId, role: 'member' as const })),
        { contactId: 'me', role: 'admin' as const },
      ],
    };
    dispatch({
      type: 'CREATE_GROUP',
      group,
      chat: {
        id,
        kind: 'group',
        refId: id,
        preview: 'Group created',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
      },
    });
    return id;
  }, []);

  const createChannel = useCallback(
    (name: string, about: string, photo?: MediaItem['photo']) => {
      const id = `ch_${Date.now()}`;
      const time = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      const channel: Channel = {
        id,
        name: name.trim() || 'New Channel',
        username: (name.trim() || 'newchannel').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'newchannel',
        about: about.trim() || 'Channel created in the local prototype.',
        photo,
        color: '#3390EC',
        subscribers: 1,
        posts: [
          {
            id: `${id}_p1`,
            text: `Welcome to ${name.trim() || 'New Channel'}! This is a sample broadcast created locally in the prototype.`,
            time,
            date: 'Today',
            views: '1',
            reactions: [{ emoji: '👍', count: 0 }],
          },
        ],
      };
      dispatch({
        type: 'CREATE_CHANNEL',
        channel,
        chat: {
          id,
          kind: 'channel',
          refId: id,
          preview: `Welcome to ${name.trim() || 'New Channel'}!`,
          time,
        },
      });
      return id;
    },
    [],
  );

  const toggleReaction = useCallback((channelId: string, postId: string, emoji: string) => {
    dispatch({ type: 'TOGGLE_REACTION', channelId, postId, emoji });
  }, []);

  const leaveGroup = useCallback((groupId: string) => {
    dispatch({ type: 'LEAVE_GROUP', groupId });
  }, []);
  const leaveChannel = useCallback((channelId: string) => {
    dispatch({ type: 'LEAVE_CHANNEL', channelId });
  }, []);

  const setAppearance = useCallback((patch: Partial<Appearance>) => {
    dispatch({ type: 'SET_APPEARANCE', patch });
  }, []);
  const toggleNotifications = useCallback((id: string) => {
    dispatch({ type: 'TOGGLE_NOTIFICATIONS', id });
  }, []);
  const setDraftMembers = useCallback((ids: string[]) => {
    dispatch({ type: 'SET_DRAFT_MEMBERS', ids });
  }, []);
  const setDraftName = useCallback((name: string) => {
    dispatch({ type: 'SET_DRAFT_NAME', name });
  }, []);
  const resetDraft = useCallback(() => dispatch({ type: 'RESET_DRAFT' }), []);

  const getContact = useCallback(
    (id: string) => (id === 'me' ? ({ ...state.user, id: 'me', status: 'online', online: true } as Contact) : state.contacts.find((c) => c.id === id)),
    [state.contacts, state.user],
  );
  const getGroup = useCallback((id: string) => state.groups.find((g) => g.id === id), [state.groups]);
  const getChannel = useCallback(
    (id: string) => state.channels.find((c) => c.id === id),
    [state.channels],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      theme,
      dispatch,
      setCountry,
      setNumber,
      signIn,
      signOut,
      markRead,
      sendMessage,
      ensurePrivateChat,
      togglePin,
      toggleMute,
      deleteChat,
      clearHistory,
      deleteMessage,
      updateUser,
      updateGroup,
      updateChannel,
      showToast,
      createGroup,
      createChannel,
      toggleReaction,
      leaveGroup,
      leaveChannel,
      setAppearance,
      toggleNotifications,
      setDraftMembers,
      setDraftName,
      resetDraft,
      getContact,
      getGroup,
      getChannel,
    }),
    [
      state,
      theme,
      setCountry,
      setNumber,
      signIn,
      signOut,
      markRead,
      sendMessage,
      ensurePrivateChat,
      togglePin,
      toggleMute,
      deleteChat,
      clearHistory,
      deleteMessage,
      updateUser,
      updateGroup,
      updateChannel,
      showToast,
      createGroup,
      createChannel,
      toggleReaction,
      leaveGroup,
      leaveChannel,
      setAppearance,
      toggleNotifications,
      setDraftMembers,
      setDraftName,
      resetDraft,
      getContact,
      getGroup,
      getChannel,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function useTheme(): Theme {
  return useApp().theme;
}
