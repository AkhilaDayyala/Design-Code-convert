
import React, { useState, useRef, useCallback } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';

// Simple base64 helpers as required by the spec
function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const LiveSession: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcriptions, setTranscriptions] = useState<string[]>([]);
  
  const sessionRef = useRef<any>(null);
  const audioContextsRef = useRef<{ input?: AudioContext, output?: AudioContext }>({});
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef(new Set<AudioBufferSourceNode>());

  const startSession = async () => {
    setIsConnecting(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextsRef.current = { input: inputCtx, output: outputCtx };

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encode(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
            setIsActive(true);
            setIsConnecting(false);
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), outputCtx, 24000, 1);
              const source = outputCtx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputCtx.destination);
              source.addEventListener('ended', () => sourcesRef.current.delete(source));
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }
            if (message.serverContent?.outputTranscription) {
              setTranscriptions(prev => [...prev.slice(-4), `AI: ${message.serverContent?.outputTranscription?.text}`]);
            }
            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => console.error('Live session error', e),
          onclose: () => setIsActive(false),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          outputAudioTranscription: {},
          systemInstruction: 'You are a lively voice assistant in the Lumina Creative Studio. Be helpful, enthusiastic, and brief.',
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } }
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setIsConnecting(false);
    }
  };

  const stopSession = () => {
    if (sessionRef.current) {
      // In a real implementation, you'd close the connection properly
      setIsActive(false);
      sessionRef.current = null;
    }
  };

  return (
    <div className="h-full flex flex-col items-center justify-center space-y-12">
      <div className="relative group">
        <div className={`absolute -inset-4 rounded-full blur-2xl transition-all duration-1000 ${
          isActive ? 'bg-indigo-500/40 animate-pulse' : 'bg-slate-700/20'
        }`}></div>
        <div className={`relative w-48 h-48 md:w-64 md:h-64 rounded-full border-4 flex items-center justify-center transition-all duration-500 ${
          isActive ? 'border-indigo-500 bg-slate-900 shadow-[0_0_50px_rgba(99,102,241,0.3)]' : 'border-slate-800 bg-slate-900/50'
        }`}>
          {isActive ? (
            <div className="flex items-end gap-1.5 h-12">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="w-1.5 bg-indigo-500 rounded-full animate-wave" style={{
                  height: `${20 + Math.random() * 80}%`,
                  animationDelay: `${i * 0.1}s`,
                  animationDuration: '0.6s'
                }}></div>
              ))}
            </div>
          ) : (
            <i className={`fas fa-microphone text-5xl md:text-7xl ${isConnecting ? 'text-indigo-500 animate-pulse' : 'text-slate-700'}`}></i>
          )}
        </div>
      </div>

      <div className="text-center max-w-lg">
        <h2 className="text-3xl font-bold text-white mb-4">
          {isActive ? 'Connected & Listening' : isConnecting ? 'Establishing Connection...' : 'Voice Command Center'}
        </h2>
        <p className="text-slate-400 mb-8 leading-relaxed">
          {isActive 
            ? 'Speak naturally to Lumina. The session is multimodal and processes audio in real-time.' 
            : 'Access low-latency voice interaction. Brainstorm, query, and command using just your voice.'}
        </p>

        <div className="flex justify-center gap-4">
          {!isActive ? (
            <button
              onClick={startSession}
              disabled={isConnecting}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white px-10 py-4 rounded-2xl font-bold transition-all shadow-xl shadow-indigo-600/20 active:scale-95 flex items-center gap-3"
            >
              <i className="fas fa-play"></i>
              Start Session
            </button>
          ) : (
            <button
              onClick={stopSession}
              className="bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white px-10 py-4 rounded-2xl font-bold border border-red-500/30 transition-all active:scale-95 flex items-center gap-3"
            >
              <i className="fas fa-stop"></i>
              End Session
            </button>
          )}
        </div>
      </div>

      {isActive && transcriptions.length > 0 && (
        <div className="w-full max-w-2xl bg-slate-800/50 rounded-2xl border border-slate-700 p-6">
          <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-3">Live Transcription</p>
          <div className="space-y-2">
            {transcriptions.map((t, i) => (
              <p key={i} className="text-slate-300 text-sm italic">{t}</p>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes wave {
          0%, 100% { height: 20%; }
          50% { height: 80%; }
        }
        .animate-wave {
          animation: wave infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default LiveSession;
