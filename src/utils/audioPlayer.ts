import { usePlatform } from '@/database/usePlatform';
import { readMp3FromOPFS } from './fileStorage';

/**
 * Loads audio from filesystem or database
 * @param filePath - Path to the file in storage
 * @param dbAudio - Fallback audio from database
 * @returns Audio blob URL for playback
 */
export async function loadAudioForPlayback(
  filePath: string,
  dbAudio: Uint8Array
): Promise<string> {
  
  const { isWeb, isAndroid, isIOS } = usePlatform();
  
  // Try to load from filesystem first
  if (isWeb()) {
    if (filePath) {
      try {
        console.log('Attempting to load from OPFS:', filePath);
        const mp3Bytes = await readMp3FromOPFS(filePath);
        const blob = new Blob([mp3Bytes.buffer as ArrayBuffer], { type: 'audio/mpeg' });
        const url = URL.createObjectURL(blob);
        console.log('Loaded from OPFS successfully');
        return url;
      } catch (error) {
        console.warn('Failed to load from OPFS, using DB audio:', error);
      }
    }
  } else if (isAndroid()) {
    console.log('Android filesystem loading: Coming soon');
    // Will use Capacitor Filesystem here later
  } else if (isIOS()) {
    console.log('iOS filesystem loading: Coming soon');
    // Will use Capacitor Filesystem here later
  }
  
  // Fallback to database audio
  console.log('Using audio from database');
  const blob = new Blob([dbAudio.buffer as ArrayBuffer], { type: 'audio/mpeg' });
  return URL.createObjectURL(blob);
}