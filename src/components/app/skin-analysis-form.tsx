
"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Image from 'next/image';
import type { AnalyzeSkinAndGenerateRoutineOutput } from '@/ai/schemas/skin-analysis';
import { getSkinAnalysis } from '@/app/actions';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, AlertCircle, Upload, Camera, Sparkles } from 'lucide-react';
import { WebcamCapture } from './webcam-capture';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from '../ui/input';
import { Progress } from '../ui/progress';
import { useIsMobile } from '@/hooks/use-mobile';

const formSchema = z.object({
  photo: z.instanceof(File).refine(file => file.size > 0, 'A photo is required for analysis.')
});

type FormValues = z.infer<typeof formSchema>;

interface Props {
  onAnalysisStart: () => void;
  onAnalysisComplete: (result: AnalyzeSkinAndGenerateRoutineOutput) => void;
  onAnalysisError: (error: string) => void;
  isLoading: boolean;
  error: string | null;
}

export function SkinAnalysisForm({ onAnalysisStart, onAnalysisComplete, onAnalysisError, isLoading, error }: Props) {
  const isMobile = useIsMobile();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  });

  const photoFile = form.watch('photo');

  useEffect(() => {
    if (photoFile) {
      const url = URL.createObjectURL(photoFile);
      setPreviewUrl(url);

      return () => URL.revokeObjectURL(url); // Cleanup
    } else {
      setPreviewUrl(null);
    }
  }, [photoFile]);

  const [activeTab, setActiveTab] = useState(isMobile ? 'camera' : 'upload');

  const handlePhotoProvided = (photo: File) => {
    form.setValue('photo', photo, { shouldValidate: true });
  };

  const handleDataUriPhoto = (dataUri: string) => {
    fetch(dataUri)
      .then(res => res.blob())
      .then(blob => {
        const file = new File([blob], "webcam-photo.jpg", { type: "image/jpeg" });
        handlePhotoProvided(file);
      });
  };

  async function onSubmit(data: FormValues) {
    onAnalysisStart();

    const formData = new FormData();
    formData.append("image", data.photo);

    try {
      const result = await getSkinAnalysis(formData);

      if (!result.success || !result.data) {
        throw new Error(result.error || 'An unknown error occurred.');
      }
      
      onAnalysisComplete(result.data);

    } catch (err: any) {
      onAnalysisError(err.message || 'An unknown error occurred.');
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      if (file.size > 5 * 1024 * 1024) {
          onAnalysisError("Image too large. Please upload under 5MB");
          return;
      }

      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
      if (!allowedTypes.includes(file.type)) {
          onAnalysisError("Unsupported image format");
          return;
      }

      handlePhotoProvided(file);
    }
  };

  const resetForm = () => {
    form.reset();
    setPreviewUrl(null);
  }

  if (isLoading) {
    return (
        <Card className="overflow-hidden border-primary/20 shadow-lg shadow-primary/10">
            <CardHeader className="bg-primary/5">
                <CardTitle className="font-headline text-3xl">Analyzing Your Skin</CardTitle>
                <CardDescription>Our AI is examining your photo. Please wait a moment.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 text-center">
                {previewUrl && (
                  <div className="relative w-full aspect-video rounded-lg overflow-hidden border-2 border-primary mb-6">
                      <Image src={previewUrl} alt="Your photo" fill className="object-cover" />
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <Loader2 className="h-12 w-12 text-primary animate-spin" />
                      </div>
                  </div>
                )}
                <Progress value={undefined} className="h-2 w-full animate-pulse" />
                <p className="text-sm text-muted-foreground mt-2">This may take up to 30 seconds...</p>
            </CardContent>
        </Card>
    )
  }

  if (previewUrl) {
    return (
      <Card className="overflow-hidden border-primary/20 shadow-lg shadow-primary/10 animate-in fade-in-0 slide-in-from-bottom-10 duration-500">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle className="font-headline text-3xl">Ready for Analysis</CardTitle>
              <CardDescription>Your photo is loaded. Click the button below to start.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative w-full aspect-video rounded-lg overflow-hidden border">
                <Image src={previewUrl} alt="Your photo for analysis" fill className="object-cover" />
              </div>
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Analysis Failed</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="flex justify-between items-center pt-4 border-t">
                  <Button variant="outline" onClick={resetForm}>
                      Choose a different photo
                  </Button>
                  <Button type="submit">
                      <Sparkles className="mr-2 h-4 w-4" />
                      Analyze Photo
                  </Button>
              </div>
            </CardContent>
          </form>
        </Form>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden border-primary/20 shadow-lg shadow-primary/10 animate-in fade-in-0 slide-in-from-bottom-10 duration-500">
      <CardHeader className="bg-primary/5">
        <CardTitle className="font-headline text-3xl">Find Your Perfect Skincare</CardTitle>
        <CardDescription>
            Provide a clear, makeup-free photo of your face for an instant AI analysis.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Analysis Failed</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
                control={form.control}
                name="photo"
                render={() => (
                    <FormItem>
                        <FormLabel>Provide a clear, makeup-free photo</FormLabel>
                        <FormControl>
                          <Tabs value={activeTab} onValueChange={setActiveTab}>
                              <TabsList className="grid w-full grid-cols-2">
                                  <TabsTrigger value="camera"><Camera className="mr-2 h-4 w-4" /> Webcam</TabsTrigger>
                                  <TabsTrigger value="upload"><Upload className="mr-2 h-4 w-4" /> Upload</TabsTrigger>
                              </TabsList>
                              <TabsContent value="camera">
                                <WebcamCapture onCapture={handleDataUriPhoto} isActive={activeTab === 'camera'} />
                              </TabsContent>
                              <TabsContent value="upload">
                                <div className="w-full aspect-video rounded-lg bg-secondary flex items-center justify-center relative overflow-hidden border-2 border-dashed hover:border-primary transition-colors">
                                  <div className="text-center space-y-2 text-muted-foreground">
                                    <Upload className="mx-auto h-8 w-8" />
                                    <p>Drag & drop or click to upload</p>
                                  </div>
                                  <Input 
                                    type="file" 
                                    accept="image/jpeg,image/png,image/webp" 
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    onChange={handleFileChange}
                                  />
                                </div>
                              </TabsContent>
                          </Tabs>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
