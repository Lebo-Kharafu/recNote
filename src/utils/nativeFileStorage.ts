import { Filesystem, Directory } from '@capacitor/filesystem';

/**
 * Saves MP3 file to native Android storage
 * @param mp3Bytes - MP3 audio data
 * @param filename - Name for the file (without extension)
 * @returns File path
 */
export async function saveMp3ToAndroid(
  mp3Bytes: Uint8Array,
  filename: string
): Promise<string> {
  
  // Convert Uint8Array to base64 for Capacitor Filesystem
  let binary = '';
  const len = mp3Bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(mp3Bytes[i]);
  }
  const base64Data = btoa(binary);
  
  // Save to Android/media/com.yourapp/recordings/
  const result = await Filesystem.writeFile({
    path: `recordings/${filename}.mp3`,
    data: base64Data,
    directory: Directory.External,
    recursive: true // Creates recordings folder if doesn't exist
  });
  
  return result.uri;
}