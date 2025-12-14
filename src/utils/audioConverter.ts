import lamejs from '@breezystack/lamejs';

/**
 * Converts any supported audio format to MP3 using Web Audio API + lamejs
 * Works on web (WebM/Opus), iOS (AAC), Android (WAV/AAC), and future desktop
 */
export async function convertToMp3(
    base64Audio: string,
    mimeType: string
): Promise<Uint8Array> {

    // Step 1: Decode base64 to ArrayBuffer
    const binaryString = atob(base64Audio);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    const audioBuffer = bytes.buffer;


    // Step 2: Use Web Audio API to decode to PCM (handles any format)
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    let decodedBuffer: AudioBuffer;
    try {
        decodedBuffer = await audioCtx.decodeAudioData(audioBuffer);
    } catch (err) {
        console.error('Audio decode failed:', err);
        throw new Error('Failed to decode audio data - unsupported format or corrupted');
    }

    const sampleRate = decodedBuffer.sampleRate;
    const numChannels = decodedBuffer.numberOfChannels;
    const duration = decodedBuffer.duration;

    // Step 3: Extract float PCM samples (-1 to 1) and convert to Int16 for lamejs
    const channels: Int16Array[] = [];
    for (let ch = 0; ch < numChannels; ch++) {
        const floatSamples = decodedBuffer.getChannelData(ch);
        const intSamples = new Int16Array(floatSamples.length);
        for (let i = 0; i < floatSamples.length; i++) {
            // Clamp and convert float to 16-bit signed integer
            const s = Math.max(-1, Math.min(1, floatSamples[i]));
            intSamples[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }
        channels.push(intSamples);
    }


    // Step 4: Encode to MP3 with lamejs
    const bitrate = 128; // kbps - you can change this (64, 128, 192, etc.)
    const mp3encoder = new lamejs.Mp3Encoder(numChannels, sampleRate, bitrate);

    const mp3Data: Uint8Array[] = [];
    const sampleBlockSize = 1152; // lamejs requirement

    if (numChannels === 1) {
        // Mono
        for (let i = 0; i < channels[0].length; i += sampleBlockSize) {
            const chunk = channels[0].subarray(i, i + sampleBlockSize);
            const mp3buf = mp3encoder.encodeBuffer(chunk);
            if (mp3buf.length > 0) {
                mp3Data.push(mp3buf);
            }
        }
    } else {
        // Stereo or more (we take first two channels)
        for (let i = 0; i < channels[0].length; i += sampleBlockSize) {
            const left = channels[0].subarray(i, i + sampleBlockSize);
            const right = channels.length > 1 ? channels[1].subarray(i, i + sampleBlockSize) : left;
            const mp3buf = mp3encoder.encodeBuffer(left, right);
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

    // Step 5: Combine all chunks into final Uint8Array
    const totalLength = mp3Data.reduce((acc, chunk) => acc + chunk.length, 0);
    const result = new Uint8Array(totalLength);
    let offset = 0;
    for (const chunk of mp3Data) {
        result.set(chunk, offset);
        offset += chunk.length;
    }

    return result;
}