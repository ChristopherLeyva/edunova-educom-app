import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { config } from '../constants/config.ts';
import { validateEvidence } from '../utils/validators.ts';
import type { Upload } from '../types/index.ts';
export type EvidenceSource = 'camera' | 'gallery' | 'file';
export async function selectEvidence(source: EvidenceSource): Promise<Upload | undefined> {
  if (source === 'file') {
    const result = await DocumentPicker.getDocumentAsync({ type: [...config.evidenceTypes], copyToCacheDirectory: true });
    if (result.canceled) return;
    const asset = result.assets[0];
    const type = asset.mimeType ?? (/\.pdf$/i.test(asset.name) ? 'application/pdf' : /\.png$/i.test(asset.name) ? 'image/png' : 'image/jpeg');
    return validateEvidence({ uri: asset.uri, name: asset.name, type });
  }
  if (source === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
    throw new Error('Autoriza el uso de la cámara para adjuntar una foto.');
  }
  const result = source === 'camera'
    ? await ImagePicker.launchCameraAsync({ quality: 0.7, mediaTypes: ['images'] })
    : await ImagePicker.launchImageLibraryAsync({ quality: 0.7, mediaTypes: ['images'] });
  if (result.canceled) return;
  const asset = result.assets[0], type = asset.mimeType ?? 'image/jpeg';
  return validateEvidence({ uri: asset.uri, name: asset.fileName ?? (type === 'image/png' ? 'evidencia.png' : 'evidencia.jpg'), type });
}
