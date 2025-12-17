"use client";

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, AlertCircle, UploadCloud, ArrowRight, ArrowLeft } from 'lucide-react';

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
  breakouts: z.string({ required_error: 'Please select breakout frequency.' }),
  feelAfterWash: z.string({ required_error: 'Please select how your skin feels.' }),
  ageRange: z.string({ required_error: 'Please select your age range.' }),
  photo: z.any().refine((file) => file instanceof File, 'A photo is required.'),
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
  const [step, setStep] = useState(1);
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
      - Breakout Frequency: ${data.breakouts}
      - Feel After Washing: ${data.feelAfterWash}
      - Age Range: ${data.ageRange}
    `;

    const result = await generateSkinCareRoutine({ photoDataUri, questionnaireData });

    if (result.success && result.data) {
      onAnalysisComplete(result.data);
    } else {
      onAnalysisError(result.error || 'An unknown error occurred.');
    }
  }

  const nextStep = async () => {
    const isValid = await form.trigger(['skinType', 'skinConcerns', 'breakouts', 'feelAfterWash', 'ageRange']);
    if (isValid) setStep(2);
  };

  const prevStep = () => setStep(1);

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Find Your Perfect Skincare</CardTitle>
        <CardDescription>
            {step === 1 ? 'Start by telling us about your skin.' : 'Upload a clear, makeup-free photo of your face.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Analysis Failed</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div style={{ display: step === 1 ? 'block' : 'none' }}>
              <div className="space-y-6">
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

                <FormField
                  control={form.control}
                  name="ageRange"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>What is your age range?</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select your age range" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {['Under 20', '20-29', '30-39', '40-49', '50+'].map(age => <SelectItem key={age} value={age}>{age}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div style={{ display: step === 2 ? 'block' : 'none' }}>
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
            </div>
            
            <div className="flex justify-between pt-4">
              {step === 1 ? (
                <div></div> 
              ) : (
                <Button type="button" variant="outline" onClick={prevStep}>
                  <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                </Button>
              )}
              
              {step === 1 ? (
                <Button type="button" onClick={nextStep}>
                  Next <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    'Analyze My Skin'
                  )}
                </Button>
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
