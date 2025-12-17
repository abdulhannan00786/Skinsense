"use client";

import { useState } from 'react';
import { Header } from '@/components/app/header';
import { SkinAnalysisForm } from '@/components/app/skin-analysis-form';
import { AnalysisResult } from '@/components/app/analysis-result';
import type { AnalyzeSkinAndGenerateRoutineOutput } from '@/ai/flows/analyze-skin-and-generate-routine';

export default function Home() {
  const [analysisResult, setAnalysisResult] = useState<AnalyzeSkinAndGenerateRoutineOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalysisComplete = (result: AnalyzeSkinAndGenerateRoutineOutput) => {
    setAnalysisResult(result);
    setIsLoading(false);
  };

  const handleAnalysisStart = () => {
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);
  };

  const handleAnalysisError = (errorMessage: string) => {
    setError(errorMessage);
    setIsLoading(false);
  };
  
  const handleReset = () => {
    setAnalysisResult(null);
    setIsLoading(false);
    setError(null);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-4xl mx-auto">
          {!analysisResult ? (
            <SkinAnalysisForm 
              onAnalysisStart={handleAnalysisStart}
              onAnalysisComplete={handleAnalysisComplete}
              onAnalysisError={handleAnalysisError}
              isLoading={isLoading}
              error={error}
            />
          ) : (
            <div className="animate-in fade-in-0 slide-in-from-bottom-10 duration-500">
              <AnalysisResult result={analysisResult} onReset={handleReset} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
