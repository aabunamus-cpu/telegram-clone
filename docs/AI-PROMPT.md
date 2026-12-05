# AI prompt, output and revisions

This document records how AI was used while building the Telegram clone. The work was done with an
AI coding agent (OpenCode) inside the project folder, not by copying a finished template.

## 1. The prompt used

The original request was written in Arabic. This is the prompt as submitted (English translation,
with the requirements that were kept):

> I have a course project: build a mobile app that clones Telegram. I want a complete React Native
> project with **20 connected screens**, using one version of Telegram as the visual reference
> (Android). It must run as a working prototype on a phone or emulator and use only local/fictional
> data — no backend.
>
> Screens: Welcome, Phone Number, Verification Code, Chat List, Global Search, Contacts, New Message,
> Private Chat, Contact Profile, Shared Media, Media Viewer, Group Chat, Group Information, New Group
> (select members), New Group (details), Channel Feed, Channel Information, New Channel, Settings,
> Chat Appearance.
>
> Requirements:
>
> - simulated sign-in with a fixed demo verification code;
> - at least one pinned chat, unread badges and a muted chat in the list;
> - live search;
> - sending local messages;
> - theme/accent/text-size preview;
> - creating a group and a channel where the data entered on one screen appears on the next;
> - at least one actual AI prompt with its output and a note on how it was used/revised;
> - a README, sample assets and a narrated video walkthrough.
>
> Make it work ("زبطلي ياه").

## 2. What the AI produced first

The first output proposed a plain React Native project with React Navigation and placeholder screens.
The output included a file tree, a stack navigator and a single mocked chat list.

**Why it was revised:** the repository instructions for this project require **Expo Router**
(routes in `src/app/`), and the course brief asks for a *connected* prototype rather than static
screens. React Navigation would have meant a second navigation system next to Expo Router.

## 3. Revision prompts and final output

Follow-up prompts asked for:

1. **Expo SDK 58 + Expo Router + TypeScript**, with every screen as a route and no dead ends.
2. **Telegram Android styling** — centred toolbar titles, hamburger drawer, `#3390EC` accent,
   pinned/unread/muted states, tinted outgoing bubbles, dotted chat wallpaper, blue compose FAB.
3. **One shared state store** so sign-in, messages, groups, channels and appearance survive
   navigation (`src/store/AppStore.tsx`).
4. **A two-step group flow** that carries `draftMemberIds` and `draftGroupName` into the details screen,
   and a channel flow that carries name/about/photo into the feed.
5. **Generated sample assets** instead of remote images, so the prototype works offline.

The resulting implementation (excerpt of the final output):

```text
src/app/
  index.tsx phone.tsx verify.tsx chats.tsx search.tsx
  contacts.tsx new-message.tsx settings.tsx appearance.tsx new-channel.tsx
  chat/[chatId].tsx profile/[contactId].tsx media/[chatId].tsx viewer/[chatId].tsx
  group/[groupId].tsx group-info/[groupId].tsx
  new-group/members.tsx new-group/details.tsx
  channel/[channelId].tsx channel-info/[channelId].tsx
src/store/AppStore.tsx   # auth, messages, groups, channels, appearance
src/data/seed.ts         # fictional contacts, chats, posts, media, files, links
src/components/          # shared header, avatar, bubbles, composer, drawer, ...
```

Key pieces produced by the agent:

- `AppStore.tsx` reducer with `SIGN_IN`, `SEND_MESSAGE` (+ a delayed `MARK_MESSAGE_READ` timer for the
  blue double tick), `MARK_READ`, `CREATE_GROUP`, `CREATE_CHANNEL`, `TOGGLE_REACTION`,
  `SET_APPEARANCE`, `LEAVE_GROUP` / `LEAVE_CHANNEL`.
- `theme/palette.ts` — `createTheme(appearance)` derives all light/dark colours from the selected
  accent and text scale; `mix()` and `withAlpha()` handle tints.
- A reusable `MessageBubble` supporting text, photo + caption and file messages in both directions.
- An `Appearance` screen with a live preview that updates the entire app as soon as a choice is tapped.

## 4. Review and fixes made after generation

- TypeScript was run with `tsc --noEmit`; errors from React Native 0.88's newer ref types
  (`TextInput`, `ScrollView`) and the removed `StyleSheet.absoluteFillObject` were fixed.
- The `Message` model was missing an optional `caption` field used by photo messages — added.
- Toggling notifications was broken because a switch row was wrapped in a disabled `Pressable`;
  the row now renders as a plain `View` when it has no press action.
- Channel screens said "1 subscribers"; pluralisation was fixed with a `subscriberLabel()` helper.
- The first group-creation draft left stale screens under the new chat; the flow now dismisses to the
  chat list before opening the created group, so the back button behaves correctly.
- The Contacts screen's search box was a shortcut to Global Search; it now filters the A–Z list in
  place, while the header search icon still opens Global Search.
- New Group Details had a "Set photo" control that did nothing and an "Add more members" row that
  pushed the same screen again; the photo toggle now works and the row goes back.
- Group Info always said "Mute" while the Notifications row could say the group was muted; the action
  now switches between Mute and Unmute and updates the row above it.
- Attachment bubbles hard-coded "PDF" in their size line; the label now uses the real file extension.
- In light mode the date pill used white text on an 18%-opaque background (very low contrast); the
  background opacity was raised to keep the label readable.
- The app was smoke-tested in the web build: sign-in (correct and incorrect code), chat list,
  live search, private/group sending with read ticks, media viewer, contact search, group and channel
  creation, new-group info, Night Mode, appearance reset and sign-out all work with no console errors.

## 5. How to reuse this prompt

If you repeat the exercise, keep the numbered screen list, the "connected/working prototype" wording,
and the demo-data constraint in the prompt. Add the repository's framework requirements (here:
Expo Router) explicitly — that was the single biggest cause of rework in this project.
