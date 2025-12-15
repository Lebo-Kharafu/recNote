
/**
 * Saves MP3 file to OPFS (Origin Private File System) on web
 * @param mp3Bytes - MP3 audio data
 * @param filename - Name for the file
 * @returns File path
 */
export async function saveMp3ToOPFS(
  mp3Bytes: Uint8Array,
  filename: string
): Promise<string> {
  
  const root = await navigator.storage.getDirectory();
  const recordingsDir = await root.getDirectoryHandle('recordings', { create: true });
  const fileHandle = await recordingsDir.getFileHandle(`${filename}.mp3`, { create: true });
  const writable = await fileHandle.createWritable();
  
  await writable.write(mp3Bytes.buffer as ArrayBuffer);
  await writable.close();
  
  return `recordings/${filename}.mp3`;
}