"use client";

import { useState } from 'react';
import { Header } from '@/components/app/header';
import { SkinAnalysisForm } from '@/components/app/skin-analysis-form';
import { AnalysisResult } from '@/components/app/analysis-result';
import type { AnalyzeSkinAndGenerateRoutineOutput } from '@/ai/flows/analyze-skin-and-generate-routine';
import { UserProfile } from '@/components/app/user-profile';

export type Screen = 'form' | 'result' | 'profile';

export interface User {
  name: string;
  email: string;
  profilePicture: string | null;
}

export default function Home() {
  const [analysisResult, setAnalysisResult] = useState<AnalyzeSkinAndGenerateRoutineOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [screen, setScreen] = useState<Screen>('form');
  const [user, setUser] = useState<User | null>(null);

  const handleAnalysisComplete = (result: AnalyzeSkinAndGenerateRoutineOutput) => {
    // Rename skinConcerns to mainConcerns for consistency
    const formattedResult = { ...result, mainConcerns: result.skinConcerns };
    // @ts-ignore
    delete formattedResult.skinConcerns;
    setAnalysisResult(formattedResult as unknown as AnalyzeSkinAndGenerateRoutineOutput);

    setIsLoading(false);
    setScreen('result');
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
    setScreen('form');
  };
  
  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    setScreen('form');
  }
  
  const handleLogout = () => {
    setUser(null);
    setScreen('form');
  }

  const handleUpdateProfilePicture = (newPicture: string) => {
    if (user) {
      setUser({ ...user, profilePicture: newPicture });
    }
  }

  const renderScreen = () => {
    switch(screen) {
      case 'form':
        return (
          <SkinAnalysisForm 
            onAnalysisStart={handleAnalysisStart}
            onAnalysisComplete={handleAnalysisComplete}
            onAnalysisError={handleAnalysisError}
            isLoading={isLoading}
            error={error}
          />
        );
      case 'result':
        return analysisResult && (
          <div className="animate-in fade-in-0 slide-in-from-bottom-10 duration-500">
            <AnalysisResult result={analysisResult} onReset={handleReset} />
          </div>
        );
      case 'profile':
        return (
          <UserProfile
            user={user}
            onLogin={handleLogin}
            onLogout={handleLogout}
            onUpdateProfilePicture={handleUpdateProfilePicture}
            onBack={() => setScreen('form')}
          />
        );
      default:
        return null;
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header onNavigate={setScreen} user={user} />
      <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-4xl mx-auto">
          {renderScreen()}
        </div>
      </main>
    </div>
  );
}
