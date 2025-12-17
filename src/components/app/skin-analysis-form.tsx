"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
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
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, AlertCircle, UploadCloud } from 'lucide-react';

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
  photo: z.instanceof(File, { message: 'A photo is required.' }).refine(file => file.size < 5 * 1024 * 1024, 'Photo must be less than 5MB.'),
});

type FormValues = z.infer<typeof formSchema>;

interface Props {
  onAnalysisStart: () => void;
  onAnalysisComplete: (result: AnalyzeSkinAndGenerateRoutineOutput) => void;
  onAnalysisError: (error: string) => void;
  isLoading: boolean;
  error: string | null;
}

const toBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });

export function SkinAnalysisForm({ onAnalysisStart, onAnalysisComplete, onAnalysisError, isLoading, error }: Props) {
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      skinConcerns: [],
    },
  });

  async function onSubmit(data: FormValues) {
    onAnalysisStart();
    const photoDataUri = await toBase64(data.photo);
    
    const questionnaireData = `
      - Skin Type: ${data.skinType}
      - Skin Concerns: ${data.skinConcerns.join(', ')}
    `;

    const result = await generateSkinCareRoutine({ photoDataUri, questionnaireData });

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
            Tell us about your skin and upload a clear, makeup-free photo of your face.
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
                <FormField
                    control={form.control}
                    name="photo"
                    render={({ field: { onChange, value, ...rest } }) => (
                        <FormItem>
                        <FormLabel>Facial Photo</FormLabel>
                        <FormControl>
                            <div className="flex flex-col items-center justify-center w-full">
                                <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-secondary hover:bg-muted">
                                    {photoPreview ? (
                                        <Image src={photoPreview} alt="Photo preview" width={256} height={256} className="h-full w-auto object-contain rounded-lg" />
                                    ) : (
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                            <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                                            <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                            <p className="text-xs text-muted-foreground">PNG, JPG or WEBP (MAX. 5MB)</p>
                                        </div>
                                    )}
                                    <Input id="dropzone-file" type="file" className="hidden" accept="image/png, image/jpeg, image/webp"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                                onChange(file);
                                                setPhotoPreview(URL.createObjectURL(file));
                                            }
                                        }}
                                        {...rest}
                                    />
                                </label>
                            </div> 
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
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
