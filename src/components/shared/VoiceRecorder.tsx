import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, Square, Play, Pause, Trash2, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VoiceRecorderProps {
    onRecordingComplete: (blob: Blob) => void;
    onReset: () => void;
    className?: string;
}

const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ onRecordingComplete, onReset, className }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [recordingBlob, setRecordingBlob] = useState<Blob | null>(null);
    const [recordingUrl, setRecordingUrl] = useState<string | null>(null);
    const [duration, setDuration] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const chunksRef = useRef<Blob[]>([]);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            if (recordingUrl) URL.revokeObjectURL(recordingUrl);
        };
    }, [recordingUrl]);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                const url = URL.createObjectURL(blob);
                setRecordingBlob(blob);
                setRecordingUrl(url);
                onRecordingComplete(blob);

                // Stop all tracks to release microphone
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
            setDuration(0);
            timerRef.current = setInterval(() => {
                setDuration(prev => prev + 1);
            }, 1000);
        } catch (err) {
            console.error('Failed to start recording', err);
            alert('Could not access microphone. Please check permissions.');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            if (timerRef.current) clearInterval(timerRef.current);
        }
    };

    const togglePlayback = () => {
        if (audioRef.current) {
            if (isPlaying) {
                audioRef.current.pause();
            } else {
                audioRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const resetRecording = () => {
        setRecordingBlob(null);
        setRecordingUrl(null);
        setDuration(0);
        setIsPlaying(false);
        onReset();
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className={cn('flex flex-col items-center p-6 border rounded-2xl bg-card/50 backdrop-blur-sm shadow-inner', className)}>
            {!recordingUrl ? (
                <div className="flex flex-col items-center gap-4">
                    <div className={cn(
                        'h-20 w-20 rounded-full flex items-center justify-center transition-all duration-500',
                        isRecording ? 'bg-destructive animate-pulse scale-110 shadow-lg shadow-destructive/25' : 'bg-primary shadow-lg shadow-primary/20'
                    )}>
                        {isRecording ? (
                            <Square className="h-8 w-8 text-white fill-white" onClick={stopRecording} />
                        ) : (
                            <Mic className="h-10 w-10 text-white" onClick={startRecording} />
                        )}
                    </div>

                    <div className="text-center">
                        <p className="text-lg font-bold tabular-nums">
                            {isRecording ? formatTime(duration) : 'Ready to record'}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                            {isRecording ? 'Recording in progress...' : 'Click the mic to start'}
                        </p>
                    </div>

                    {isRecording && (
                        <div className="flex gap-1 items-end h-6">
                            {[...Array(8)].map((_, i) => (
                                <div
                                    key={i}
                                    className="w-1 bg-destructive rounded-full animate-bounce"
                                    style={{
                                        height: `${Math.random() * 100 + 20}%`,
                                        animationDelay: `${i * 0.1}s`,
                                        animationDuration: '0.5s'
                                    }}
                                />
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                <div className="w-full space-y-4">
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-xl border border-border">
                        <div className="flex items-center gap-3">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-10 w-10 rounded-full bg-primary/10 text-primary hover:bg-primary/20"
                                onClick={togglePlayback}
                            >
                                {isPlaying ? <Pause className="h-5 w-5 fill-primary" /> : <Play className="h-5 w-5 fill-primary" />}
                            </Button>
                            <div>
                                <p className="text-sm font-semibold text-foreground">Voice Note</p>
                                <p className="text-xs text-muted-foreground">{formatTime(duration)}</p>
                            </div>
                        </div>

                        <audio
                            ref={audioRef}
                            src={recordingUrl}
                            onEnded={() => setIsPlaying(false)}
                            className="hidden"
                        />

                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                            onClick={resetRecording}
                        >
                            <Trash2 className="h-5 w-5" />
                        </Button>
                    </div>

                    <p className="text-center text-[10px] uppercase tracking-widest font-bold text-status-approved flex items-center justify-center gap-1">
                        <Check className="h-3 w-3" /> Recording Ready
                    </p>
                </div>
            )}
        </div>
    );
};

export default VoiceRecorder;
