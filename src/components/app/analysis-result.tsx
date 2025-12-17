"use client";

import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Sun, Moon, ShoppingBag, User, CheckCircle, RotateCcw } from 'lucide-react';
import type { AnalyzeSkinAndGenerateRoutineOutput } from '@/ai/flows/analyze-skin-and-generate-routine';
import { PlaceHolderImages, type ImagePlaceholder } from '@/lib/placeholder-images';

interface Props {
  result: AnalyzeSkinAndGenerateRoutineOutput;
  onReset: () => void;
}

function getProductImage(productName: string): ImagePlaceholder {
    const name = productName.toLowerCase();
    const keywords: { [key: string]: string } = {
      cleanser: 'cleanser',
      moisturizer: 'moisturizer',
      cream: 'moisturizer',
      sunscreen: 'sunscreen',
      spf: 'sunscreen',
      serum: 'serum',
    };
  
    for (const keyword in keywords) {
      if (name.includes(keyword)) {
        const image = PlaceHolderImages.find(p => p.id === keywords[keyword]);
        if (image) return image;
      }
    }
    return PlaceHolderImages.find(p => p.id === 'default-product')!;
}

export function AnalysisResult({ result, onReset }: Props) {
  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="bg-primary/10 p-3 rounded-full border border-primary/20">
                <User className="h-6 w-6 text-primary" />
            </div>
            <div>
                <CardTitle className="font-headline text-3xl">Your Skin Profile</CardTitle>
                <CardDescription>Here's what our AI found about your skin.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4 items-center">
            <div>
                <p className="text-sm font-medium text-muted-foreground">Skin Type</p>
                <Badge variant="secondary" className="text-lg py-1 px-3 bg-primary/10 text-primary border border-primary/20">{result.skinType}</Badge>
            </div>
            <div>
                <p className="text-sm font-medium text-muted-foreground">Main Concerns</p>
                <div className="flex flex-wrap gap-2 mt-1">
                    {result.skinConcerns.map((concern) => (
                        <Badge key={concern} variant="outline">{concern}</Badge>
                    ))}
                </div>
            </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-8">
        <Card className="bg-card/50">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Sun className="h-6 w-6 text-amber-500" />
              <CardTitle className="font-headline text-2xl">Morning Routine</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {result.morningRoutine.map((step, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card className="bg-card/50">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Moon className="h-6 w-6 text-indigo-400" />
              <CardTitle className="font-headline text-2xl">Night Routine</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {result.nightRoutine.map((step, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
            <div className="flex items-center gap-3">
              <ShoppingBag className="h-6 w-6 text-emerald-500" />
              <CardTitle className="font-headline text-2xl">Product Recommendations</CardTitle>
            </div>
          <CardDescription>Products tailored to your skin needs. These are suggestions and you should always patch-test new products.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {result.productRecommendations.map((product, index) => {
                const productImage = getProductImage(product);
                return (
                    <div key={index} className="flex items-center text-left gap-4 p-3 rounded-lg border bg-secondary/30 hover:bg-secondary/50 transition-colors">
                        <div className="relative w-20 h-20 rounded-md overflow-hidden border bg-secondary shrink-0">
                            <Image 
                                src={productImage.imageUrl} 
                                alt={productImage.description} 
                                fill
                                sizes="80px"
                                className="object-cover"
                                data-ai-hint={productImage.imageHint}
                            />
                        </div>
                        <p className="text-sm font-medium">{product}</p>
                    </div>
                );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="text-center pt-4">
        <Button onClick={onReset} variant="outline">
          <RotateCcw className="mr-2 h-4 w-4" />
          Start Over
        </Button>
      </div>
    </div>
  );
}
