"use client";

import { useState, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Image from 'next/image';
import { generateSkinCareRoutine } from '@/app/actions';
import type { AnalyzeSkinAndGenerateRoutineOutput } from '@/ai/flows/analyze-skin-and-generate-routine';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, AlertCircle, Upload, Camera, Sparkles } from 'lucide-react';
import { WebcamCapture } from './webcam-capture';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from '../ui/input';

const skinConcerns = [
    { id: 'acne', label: 'Acne & Blemishes' },
    { id: 'dryness', label: 'Dryness & Dehydration' },
    { id: 'oiliness', label: 'Oiliness & Enlarged Pores' },
    { id: 'redness', label: 'Redness & Irritation' },
    { id: 'wrinkles', label: 'Fine Lines & Wrinkles' },
    { id: 'pigmentation', label: 'Dark Spots & Pigmentation' },
];

const formSchema = z.object({
  skinType: z.string({ required_error: 'Please select your skin type.' }),
  skinConcerns: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: 'You have to select at least one concern.',
  }),
  photoDataUri: z.string({ required_error: 'A photo is required for analysis.' }),
});

type FormValues = z.infer<typeof formSchema>;

interface Props {
  onAnalysisStart: () => void;
  onAnalysisComplete: (result: AnalyzeSkinAndGenerateRoutineOutput) => void;
  onAnalysisError: (error: string) => void;
  isLoading: boolean;
  error: string | null;
}

function PhotoPreview({ photoDataUri }: { photoDataUri: string | undefined }) {
    if (!photoDataUri) return null;

    return (
        <div className="mt-4 relative w-full aspect-video rounded-lg overflow-hidden border-2 border-primary">
             <Image src={photoDataUri} alt="Your photo" fill className="object-cover" />
             <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <div className="bg-primary/80 text-primary-foreground p-3 rounded-full">
                    <Sparkles className="h-8 w-8" />
                </div>
             </div>
        </div>
    )
}

export function SkinAnalysisForm({ onAnalysisStart, onAnalysisComplete, onAnalysisError, isLoading, error }: Props) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      skinConcerns: [],
      photoDataUri: '',
    },
  });

  const photoDataUri = useWatch({
    control: form.control,
    name: 'photoDataUri',
  });

  async function onSubmit(data: FormValues) {
    onAnalysisStart();
    
    const questionnaireData = `
      - Skin Type: ${data.skinType}
      - Skin Concerns: ${data.skinConcerns.join(', ')}
    `;

    const result = await generateSkinCareRoutine({ photoDataUri: data.photoDataUri, questionnaireData });

    if (result.success && result.data) {
      onAnalysisComplete(result.data);
    } else {
      onAnalysisError(result.error || 'An unknown error occurred.');
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          form.setValue('photoDataUri', event.target.result as string, { shouldValidate: true });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Card className="overflow-hidden border-primary/20 shadow-lg shadow-primary/10">
      <CardHeader className="bg-primary/5">
        <CardTitle className="font-headline text-3xl">Find Your Perfect Skincare</CardTitle>
        <CardDescription>
            Just a few questions and a clear, makeup-free photo of your face is all we need.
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
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid md:grid-cols-2 gap-8 items-start">
                <div className="space-y-8">
                  <FormField
                    control={form.control}
                    name="skinType"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel>1. How would you describe your skin?</FormLabel>
                        <FormControl>
                          <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                            {['Oily', 'Dry', 'Combination', 'Normal', 'Sensitive'].map((type) => (
                                <FormItem key={type} className="flex items-center space-x-3 space-y-0">
                                  <FormControl><RadioGroupItem value={type} /></FormControl>
                                  <FormLabel className="font-normal">{type}</FormLabel>
                                </FormItem>
                            ))}
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="skinConcerns"
                    render={() => (
                      <FormItem>
                        <FormLabel>2. What are your main skin concerns?</FormLabel>
                        {skinConcerns.map((item) => (
                          <FormField
                            key={item.id}
                            control={form.control}
                            name="skinConcerns"
                            render={({ field }) => (
                              <FormItem key={item.id} className="flex flex-row items-start space-x-3 space-y-0">
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(item.label)}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([...(field.value || []), item.label])
                                        : field.onChange(field.value?.filter((value) => value !== item.label));
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal">{item.label}</FormLabel>
                              </FormItem>
                            )}
                          />
                        ))}
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="space-y-4">
                    <FormField
                        control={form.control}
                        name="photoDataUri"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>3. Provide a clear, makeup-free photo</FormLabel>
                                <FormControl>
                                  <Tabs defaultValue="camera">
                                      <TabsList className="grid w-full grid-cols-2">
                                          <TabsTrigger value="camera"><Camera className="mr-2" /> Webcam</TabsTrigger>
                                          <TabsTrigger value="upload"><Upload className="mr-2" /> Upload</TabsTrigger>
                                      </TabsList>
                                      <TabsContent value="camera">
                                        <WebcamCapture onCapture={(photo) => field.onChange(photo)} />
                                      </TabsContent>
                                      <TabsContent value="upload">
                                        <div className="w-full aspect-video rounded-lg bg-secondary flex items-center justify-center relative overflow-hidden border-2 border-dashed">
                                          <div className="text-center space-y-2 text-muted-foreground">
                                            <Upload className="mx-auto h-8 w-8" />
                                            <p>Drag & drop or click to upload</p>
                                          </div>
                                          <Input 
                                            type="file" 
                                            accept="image/*" 
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                            onChange={handleFileChange}
                                          />
                                        </div>
                                      </TabsContent>
                                  </Tabs>
                                </FormControl>
                                <FormMessage />
                                <PhotoPreview photoDataUri={photoDataUri} />
                            </FormItem>
                        )}
                    />
                </div>
            </div>
            
            <div className="flex justify-end pt-4 border-t">
                <Button type="submit" disabled={isLoading || !photoDataUri} size="lg">
                    {isLoading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                    </>
                    ) : (
                    <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Analyze My Skin
                    </>
                    )}
                </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
