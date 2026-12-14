import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import type { AttachmentKind } from '@/types';

export type DeviceAttachment =
  | { kind: 'image'; uri: string; name: string; size: number }
  | { kind: 'video'; uri: string; name: string; size: number; durationSec: number }
  | { kind: 'audio'; uri: string; name: string; size: number; durationSec: number }
  | { kind: 'file'; uri: string; name: string; size: number; fileKind: AttachmentKind };

export function formatFileSize(bytes: number): string {
  if (bytes <= 0) return 'Unknown size';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, '')} MB`;
}

export function formatDurationSec(seconds: number): string {
  const safeSeconds = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(safeSeconds / 60);
  return `${minutes}:${String(safeSeconds % 60).padStart(2, '0')}`;
}

export async function pickProfileImage(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.9,
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (!asset) throw new Error('The selected photo could not be opened.');
  return asset.uri;
}

export function attachmentKindFromName(name: string, mimeType?: string): AttachmentKind {
  const extension = name.split('.').pop()?.toLowerCase();
  if (extension === 'pdf') return 'pdf';
  if (['doc', 'docx', 'rtf'].includes(extension ?? '')) return 'doc';
  if (['xls', 'xlsx', 'csv'].includes(extension ?? '')) return 'sheet';
  if (['ppt', 'pptx'].includes(extension ?? '')) return 'ppt';
  if (mimeType?.startsWith('image/')) return 'img';
  return 'other';
}

function fallbackName(prefix: string, extension: string): string {
  return `${prefix}-${Date.now()}.${extension}`;
}

export async function pickDeviceAttachment(kind: 'image' | 'video' | 'audio' | 'file'): Promise<DeviceAttachment | null> {
  if (kind === 'image' || kind === 'video') {
    if (kind === 'video') {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        throw new Error('Photo library permission is required to choose a video.');
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: kind === 'image' ? ['images'] : ['videos'],
      quality: 1,
    });
    if (result.canceled) return null;

    const asset = result.assets[0];
    if (!asset) throw new Error('The selected media could not be opened.');
    if (kind === 'image') {
      return {
        kind,
        uri: asset.uri,
        name: asset.fileName ?? fallbackName('photo', 'jpg'),
        size: asset.fileSize ?? 0,
      };
    }
    return {
      kind,
      uri: asset.uri,
      name: asset.fileName ?? fallbackName('video', 'mp4'),
      size: asset.fileSize ?? 0,
      durationSec: Math.max(0, Math.round((asset.duration ?? 0) / 1000)),
    };
  }

  const result = await DocumentPicker.getDocumentAsync({
    type: kind === 'audio' ? 'audio/*' : '*/*',
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (result.canceled) return null;

  const asset = result.assets[0];
  if (!asset) throw new Error('The selected file could not be opened.');
  if (kind === 'audio') {
    return {
      kind,
      uri: asset.uri,
      name: asset.name,
      size: asset.size ?? 0,
      durationSec: 0,
    };
  }
  return {
    kind,
    uri: asset.uri,
    name: asset.name,
    size: asset.size ?? 0,
    fileKind: attachmentKindFromName(asset.name, asset.mimeType),
  };
}
