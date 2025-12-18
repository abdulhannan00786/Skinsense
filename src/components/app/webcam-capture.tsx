"use client";

import { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Camera, RefreshCcw, Check, VideoOff } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface WebcamCaptureProps {
  onCapture: (imageDataUrl: string) => void;
}

export function WebcamCapture({ onCapture }: WebcamCaptureProps) {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) {
      return;
    }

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
        setHasCameraPermission(false);
        if (error instanceof DOMException && error.name === "NotAllowedError") {
            // This is an expected error when the user denies permission.
            // The UI will show an alert, so no need for a console log or toast.
        } else {
            console.error('Error accessing camera:', error);
            toast({
              variant: 'destructive',
              title: 'Camera Error',
              description: 'Could not access the camera. Please check your device.',
            });
        }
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
  }, [isClient, toast]);

  const capturePhoto = useCallback(() => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        // Flip the image horizontally
        context.translate(canvas.width, 0);
        context.scale(-1, 1);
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

  if (!isClient || hasCameraPermission === null) {
    return (
        <div className="w-full aspect-video rounded-lg bg-secondary flex items-center justify-center relative overflow-hidden text-muted-foreground">
            Loading Camera...
        </div>
    );
  }

  if (hasCameraPermission === false) {
    return (
        <div className="w-full aspect-video rounded-lg bg-secondary flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center bg-background">
                <Alert variant="destructive" className="w-auto">
                    <AlertTitle className="flex items-center gap-2"><VideoOff className="h-5 w-5" />Camera Access Denied</AlertTitle>
                    <AlertDescription>
                        Please grant camera permission in your browser settings to use this feature.
                    </AlertDescription>
                </Alert>
            </div>
        </div>
    );
  }

  return (
    <div className="w-full aspect-video rounded-lg bg-secondary flex items-center justify-center relative overflow-hidden">
      {photo ? (
        <div className="w-full h-full relative">
          <Image src={photo} alt="Captured photo" fill className="object-cover" />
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
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline style={{ transform: 'scaleX(-1)' }} />
            <div className="absolute bottom-4">
                <Button size="icon" onClick={capturePhoto} className="h-14 w-14 rounded-full">
                    <Camera className="h-6 w-6" />
                    <span className="sr-only">Capture Photo</span>
                </Button>
            </div>
        </>
      )}
    </div>
  );
}
