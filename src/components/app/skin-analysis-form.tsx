"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { generateSkinCareRoutine } from '@/app/actions';
import type { AnalyzeSkinAndGenerateRoutineOutput } from '@/ai/flows/analyze-skin-and-generate-routine';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, AlertCircle } from 'lucide-react';
import { WebcamCapture } from './webcam-capture';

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
  photoDataUri: z.string({ required_error: 'A photo is required.' }),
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
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      skinConcerns: [],
    },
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

  return (
    <Card className="overflow-hidden border-primary/20 shadow-lg shadow-primary/10">
      <CardHeader className="bg-primary/5">
        <CardTitle className="font-headline text-3xl">Find Your Perfect Skincare</CardTitle>
        <CardDescription>
            Tell us about your skin and take a clear, makeup-free photo of your face.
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
            <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <FormField
                        control={form.control}
                        name="photoDataUri"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Facial Photo</FormLabel>
                            <FormControl>
                                <WebcamCapture onCapture={field.onChange} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
                <div className="space-y-8">
                  <FormField
                    control={form.control}
                    name="skinType"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel>How would you describe your skin?</FormLabel>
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
                        <FormLabel>What are your main skin concerns?</FormLabel>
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
            </div>
            
            <div className="flex justify-end pt-4">
                <Button type="submit" disabled={isLoading} size="lg">
                    {isLoading ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                    </>
                    ) : (
                    'Analyze My Skin'
                    )}
                </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}