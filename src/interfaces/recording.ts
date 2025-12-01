export interface Recording {
  title: string;
  path: string;
  cover: string | Uint8Array | Buffer;
  audio: string | Uint8Array | Buffer; 
  date: string;
  duration: number;
  liveTranscription: string;
  postTranscription: string;
  notes: string;
}
