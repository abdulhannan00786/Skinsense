"use client";

import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sun, Moon, ShoppingBag, User, CheckCircle, RotateCcw, ExternalLink, Sparkles, ShieldCheck, ShieldOff } from 'lucide-react';
import type { AnalyzeSkinAndGenerateRoutineOutput } from '@/ai/schemas/skin-analysis';
import { PlaceHolderImages, type ImagePlaceholder } from '@/lib/placeholder-images';

interface Props {
  result: AnalyzeSkinAndGenerateRoutineOutput;
  onReset: () => void;
}

const BeardIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-yellow-600">
        <path d="M14 19.5c-2.2 0-4-1.8-4-4V12c0-.6.4-1 1-1h6c.6 0 1 .4 1 1v3.5c0 2.2-1.8 4-4 4z"/>
        <path d="M14 15.5c-1.1 0-2-.9-2-2V12h4v1.5c0 1.1-.9 2-2 2z"/>
        <path d="M14 19.5v-1.5"/>
        <path d="M12 12c-1.7 0-3-1.3-3-3s1.3-3 3-3"/>
        <path d="M16 12c1.7 0 3-1.3 3-3s-1.3-3-3-3"/>
        <path d="M12 9c0-1.7 1.3-3 3-3s3 1.3 3 3"/>
    </svg>
)

function getProductImage(productName: string): ImagePlaceholder {
    if (!productName) return PlaceHolderImages.find(p => p.id === 'default-product')!;
    
    const name = productName.toLowerCase();
    const keywords: { [key: string]: string } = {
      'cleanser': 'cleanser',
      'moisturizer': 'moisturizer',
      'cream': 'moisturizer',
      'sunscreen': 'sunscreen',
      'spf': 'sunscreen',
      'serum': 'serum',
      'beard oil': 'beard-oil',
      'beard balm': 'beard-balm',
      'beard wash': 'beard-wash',
    };
  
    for (const keyword in keywords) {
      if (name.includes(keyword)) {
        const image = PlaceHolderImages.find(p => p.id === keywords[keyword]);
        if (image) return image;
      }
    }
    return PlaceHolderImages.find(p => p.id === 'default-product')!;
}

function getShoppingUrl(productName: string): string {
  if (!productName) return 'https://www.google.com/search?tbm=shop';
  const encodedProductName = encodeURIComponent(productName);
  return `https://www.google.com/search?q=${encodedProductName}&tbm=shop`;
}

export function AnalysisResult({ result, onReset }: Props) {
  const { 
    skinType = 'Unknown', 
    mainConcerns = [], 
    severityLevels = {}, 
    skinHealthScore = 0, 
    recommendedIngredients = [], 
    ingredientsToAvoid = [], 
    hasBeard = false, 
    beardRoutine = [], 
    beardProductRecommendations = [], 
    productRecommendations = [], 
    skincareRoutine = { morning: [], night: [] }
  } = result || {};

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
        <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-4 items-center">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">Skin Type</p>
                    <Badge variant="secondary" className="text-lg py-1 px-3 bg-primary/10 text-primary border border-primary/20">{skinType}</Badge>
                </div>
                {Array.isArray(mainConcerns) && mainConcerns.length > 0 && (
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Main Concerns</p>
                        <div className="flex flex-wrap gap-2 mt-1">
                            {mainConcerns.map((concern) => (
                                <Badge key={concern} variant="outline">{concern}</Badge>
                            ))}
                        </div>
                    </div>
                )}
                <div>
                    <p className="text-sm font-medium text-muted-foreground">Overall Health Score</p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-primary">{skinHealthScore}</span>
                        <span className="text-sm text-muted-foreground">/ 100</span>
                    </div>
                </div>
            </div>
            {severityLevels && Object.keys(severityLevels).length > 0 && (
                <div className="grid md:grid-cols-3 gap-4 pt-4 border-t">
                    {Object.entries(severityLevels).map(([concern, level]) => (
                        <div key={concern}>
                            <p className="text-sm font-medium capitalize">{concern}</p>
                            <Badge variant={level === 'high' ? 'destructive' : level === 'medium' ? 'secondary' : 'outline'} className="mt-1 capitalize">{level as string}</Badge>
                        </div>
                    ))}
                </div>
            )}
        </CardContent>
      </Card>

      <Card>
          <CardHeader>
              <div className="flex items-center gap-3">
                  <Sparkles className="h-6 w-6 text-amber-400" />
                  <CardTitle className="font-headline text-2xl">Ingredient Intel</CardTitle>
              </div>
          </CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-6">
              <div>
                  <h4 className="flex items-center gap-2 font-semibold text-emerald-400 mb-3">
                      <ShieldCheck className="h-5 w-5"/>
                      Recommended Ingredients
                  </h4>
                  <div className="flex flex-wrap gap-2">
                      {Array.isArray(recommendedIngredients) && recommendedIngredients.map(ing => <Badge key={ing} variant="outline">{ing}</Badge>)}
                  </div>
              </div>
              <div>
                  <h4 className="flex items-center gap-2 font-semibold text-rose-400 mb-3">
                      <ShieldOff className="h-5 w-5"/>
                      Ingredients to Avoid
                  </h4>
                  <div className="flex flex-wrap gap-2">
                      {Array.isArray(ingredientsToAvoid) && ingredientsToAvoid.map(ing => <Badge key={ing} variant="outline" className="border-rose-400/50 text-rose-400">{ing}</Badge>)}
                  </div>
              </div>
          </CardContent>
      </Card>

      {skincareRoutine && (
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
                {Array.isArray(skincareRoutine.morning) && skincareRoutine.morning.map((step, index) => (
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
                {Array.isArray(skincareRoutine.night) && skincareRoutine.night.map((step, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}

      {hasBeard && Array.isArray(beardRoutine) && beardRoutine.length > 0 && (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-3">
                    <BeardIcon />
                    <CardTitle className="font-headline text-2xl">Beard Care Routine</CardTitle>
                </div>
            </CardHeader>
            <CardContent>
                <ul className="space-y-4">
                    {beardRoutine.map((step, index) => (
                        <li key={index} className="flex items-start gap-3">
                            <CheckCircle className="h-5 w-5 text-yellow-600 mt-0.5 shrink-0" />
                            <span>{step}</span>
                        </li>
                    ))}
                </ul>
            </CardContent>
        </Card>
      )}


      <Card>
        <CardHeader>
            <div className="flex items-center gap-3">
              <ShoppingBag className="h-6 w-6 text-emerald-500" />
              <CardTitle className="font-headline text-2xl">Product Recommendations</CardTitle>
            </div>
          <CardDescription>Products tailored to your skin and beard needs. These are suggestions and you should always patch-test new products.</CardDescription>
        </CardHeader>
        <CardContent>
            <p className="text-sm font-medium text-muted-foreground mb-4">For your skin:</p>
            {Array.isArray(productRecommendations) && productRecommendations.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {productRecommendations.map((product, index) => {
                        const productImage = getProductImage(product.name);
                        const shoppingUrl = getShoppingUrl(product.name);
                        return (
                            <div key={index} className="flex flex-col text-left gap-4 p-4 rounded-lg border bg-secondary/30 hover:bg-secondary/50 transition-colors group">
                                <div className="flex items-start gap-4">
                                    <div className="relative w-16 h-16 rounded-md overflow-hidden border bg-secondary shrink-0">
                                        <Image 
                                            src={productImage.imageUrl} 
                                            alt={productImage.description} 
                                            fill
                                            sizes="64px"
                                            className="object-cover"
                                            data-ai-hint={productImage.imageHint}
                                        />
                                    </div>
                                    <p className="text-sm font-medium flex-1">{product.name}</p>
                                </div>
                                <Button asChild size="sm" className="w-full">
                                    <Link href={shoppingUrl} target="_blank">
                                        Buy Now <ExternalLink className="ml-2 h-4 w-4" />
                                    </Link>
                                </Button>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <p className="text-sm text-muted-foreground">No specific product recommendations at this time.</p>
            )}

            {hasBeard && Array.isArray(beardProductRecommendations) && beardProductRecommendations.length > 0 && (
                <>
                    <p className="text-sm font-medium text-muted-foreground my-4 pt-4 border-t">For your beard:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {beardProductRecommendations.map((product, index) => {
                            const productImage = getProductImage(product.name);
                            const shoppingUrl = getShoppingUrl(product.name);
                            return (
                                <div key={index} className="flex flex-col text-left gap-4 p-4 rounded-lg border bg-secondary/30 hover:bg-secondary/50 transition-colors group">
                                    <div className="flex items-start gap-4">
                                        <div className="relative w-16 h-16 rounded-md overflow-hidden border bg-secondary shrink-0">
                                            <Image 
                                                src={productImage.imageUrl} 
                                                alt={productImage.description} 
                                                fill
                                                sizes="64px"
                                                className="object-cover"
                                                data-ai-hint={productImage.imageHint}
                                            />
                                        </div>
                                        <p className="text-sm font-medium flex-1">{product.name}</p>
                                    </div>
                                    <Button asChild size="sm" className="w-full">
                                        <Link href={shoppingUrl} target="_blank">
                                            Buy Now <ExternalLink className="ml-2 h-4 w-4" />
                                        </Link>
                                    </Button>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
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
