import lamejs from '@breezystack/lamejs';

/**
 * Converts audio data to MP3 format
 * @param base64Audio - Base64 encoded audio data
 * @param mimeType - Original audio format (e.g., "audio/wav", "audio/aac")
 * @returns MP3 data as Uint8Array
 */
export async function convertToMp3(
  base64Audio: string,
  mimeType: string
): Promise<Uint8Array> {
  
  // Decode Base64 to bytes
  const binaryString = atob(base64Audio);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  // Parse WAV format (assuming WAV for web - we'll handle others later)
  const dataView = new DataView(bytes.buffer);
  
  // WAV header parsing
  const numChannels = dataView.getUint16(22, true);
  const sampleRate = dataView.getUint32(24, true);
  const bitsPerSample = dataView.getUint16(34, true);
  
  // Find data chunk
  let dataOffset = 36;
  while (dataOffset < bytes.length) {
    const chunkId = String.fromCharCode(...bytes.slice(dataOffset, dataOffset + 4));
    const chunkSize = dataView.getUint32(dataOffset + 4, true);
    
    if (chunkId === 'data') {
      dataOffset += 8;
      break;
    }
    dataOffset += 8 + chunkSize;
  }
  
  // Extract PCM samples
  const pcmData = bytes.slice(dataOffset);
  const samples = new Int16Array(pcmData.buffer, pcmData.byteOffset, pcmData.byteLength / 2);
  
  // Convert to MP3 using lamejs
  const mp3encoder = new lamejs.Mp3Encoder(numChannels, sampleRate, 128);
  const mp3Data: Uint8Array[] = [];
  
  const sampleBlockSize = 1152;
  
  if (numChannels === 1) {
    // Mono
    for (let i = 0; i < samples.length; i += sampleBlockSize) {
      const mono = samples.slice(i, i + sampleBlockSize);
      const mp3buf = mp3encoder.encodeBuffer(mono);
      if (mp3buf.length > 0) {
        mp3Data.push(mp3buf);
      }
    }
  } else {
    // Stereo - need to split left/right channels
    const left = new Int16Array(samples.length / 2);
    const right = new Int16Array(samples.length / 2);
    
    for (let i = 0; i < samples.length / 2; i++) {
      left[i] = samples[i * 2];
      right[i] = samples[i * 2 + 1];
    }
    
    for (let i = 0; i < left.length; i += sampleBlockSize) {
      const leftChunk = left.slice(i, i + sampleBlockSize);
      const rightChunk = right.slice(i, i + sampleBlockSize);
      const mp3buf = mp3encoder.encodeBuffer(leftChunk, rightChunk);
      if (mp3buf.length > 0) {
        mp3Data.push(mp3buf);
      }
    }
  }
  
  // Flush remaining data
  const mp3buf = mp3encoder.flush();
  if (mp3buf.length > 0) {
    mp3Data.push(mp3buf);
  }
  
  // Combine all MP3 chunks
  const totalLength = mp3Data.reduce((acc, arr) => acc + arr.length, 0);
  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of mp3Data) {
    result.set(chunk, offset);
    offset += chunk.length;
  }
  
  return result;
}