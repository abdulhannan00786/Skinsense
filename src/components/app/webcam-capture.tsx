"use client";

import { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { Camera, RefreshCcw, Check, Video, VideoOff } from 'lucide-react';

interface WebcamCaptureProps {
  onCapture: (imageDataUrl: string) => void;
}

export function WebcamCapture({ onCapture }: WebcamCaptureProps) {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Not Supported',
          description: 'Your browser does not support camera access.',
        });
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings.',
        });
      }
    };

    getCameraPermission();

    return () => {
      // Cleanup: stop video stream when component unmounts
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast]);

  const capturePhoto = useCallback(() => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setPhoto(dataUrl);
      }
    }
  }, []);

  const confirmPhoto = () => {
    if (photo) {
      onCapture(photo);
    }
  };

  const retakePhoto = () => {
    setPhoto(null);
  };

  return (
    <div className="w-full aspect-video rounded-lg bg-secondary flex items-center justify-center relative overflow-hidden">
      {hasCameraPermission === false && (
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <VideoOff className="h-10 w-10" />
            <p className="text-center">Camera access is required. <br />Please enable it in your browser settings.</p>
        </div>
      )}

      {photo ? (
        <div className="w-full h-full relative">
          <Image src={photo} alt="Captured photo" layout="fill" objectFit="cover" />
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center gap-4">
            <Button size="icon" variant="secondary" onClick={retakePhoto}>
              <RefreshCcw className="h-5 w-5" />
              <span className="sr-only">Retake Photo</span>
            </Button>
            <Button size="icon" onClick={confirmPhoto}>
              <Check className="h-5 w-5" />
              <span className="sr-only">Confirm Photo</span>
            </Button>
          </div>
        </div>
      ) : (
        <>
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
            {hasCameraPermission && (
                <div className="absolute bottom-4">
                    <Button size="icon" onClick={capturePhoto} className="h-14 w-14 rounded-full">
                        <Camera className="h-6 w-6" />
                        <span className="sr-only">Capture Photo</span>
                    </Button>
                </div>
            )}
        </>
      )}
    </div>
  );
}
