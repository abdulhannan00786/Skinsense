"use client";

import { useState } from 'react';
import Image from 'next/image';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, Edit2, LogOut } from "lucide-react";
import type { User } from '@/app/page';

interface UserProfileProps {
    user: User | null;
    onLogin: (user: User) => void;
    onLogout: () => void;
    onUpdateProfilePicture: (newPicture: string) => void;
    onBack: () => void;
}

export function UserProfile({ user, onLogin, onLogout, onUpdateProfilePicture, onBack }: UserProfileProps) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Mock login
    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        onLogin({ name: 'Demo User', email, profilePicture: null });
    }

    // Mock signup
    const handleSignup = (e: React.FormEvent) => {
        e.preventDefault();
        onLogin({ name, email, profilePicture: null });
    }

    const handleProfilePicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    onUpdateProfilePicture(event.target.result as string);
                }
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const getInitials = (name: string) => {
        const names = name.split(' ');
        if (names.length > 1) {
          return `${names[0][0]}${names[names.length - 1][0]}`;
        }
        return names[0][0];
      };

    if (user) {
        return (
            <div className="animate-in fade-in-0 slide-in-from-bottom-10 duration-500">
                <div className="flex items-center gap-4 mb-8">
                    <Button variant="outline" size="icon" onClick={onBack}>
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <h2 className="text-3xl font-headline">My Profile</h2>
                </div>
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <Avatar className="h-20 w-20">
                                    <AvatarImage src={user.profilePicture || ''} alt={user.name} />
                                    <AvatarFallback className="text-3xl">{getInitials(user.name)}</AvatarFallback>
                                </Avatar>
                                <label htmlFor="profile-pic-upload" className="absolute -bottom-1 -right-1 bg-primary text-primary-foreground rounded-full p-1.5 cursor-pointer hover:bg-primary/90">
                                    <Edit2 className="h-3 w-3" />
                                </label>
                                <Input id="profile-pic-upload" type="file" accept="image/*" className="hidden" onChange={handleProfilePicChange} />
                            </div>
                            <div>
                                <CardTitle className="text-2xl">{user.name}</CardTitle>
                                <CardDescription>{user.email}</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Button variant="outline" onClick={onLogout}>
                            <LogOut className="mr-2 h-4 w-4" />
                            Log Out
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

  return (
    <div className="animate-in fade-in-0 slide-in-from-bottom-10 duration-500">
        <div className="flex items-center gap-4 mb-8">
            <Button variant="outline" size="icon" onClick={onBack}>
                <ArrowLeft className="h-4 w-4" />
            </Button>
            <h2 className="text-3xl font-headline">My Profile</h2>
        </div>
      
      <Tabs defaultValue="login" className="max-w-md mx-auto">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="login">Log In</TabsTrigger>
          <TabsTrigger value="signup">Sign Up</TabsTrigger>
        </TabsList>
        <TabsContent value="login">
          <Card>
            <form onSubmit={handleLogin}>
                <CardHeader>
                <CardTitle>Welcome Back</CardTitle>
                <CardDescription>Enter your credentials to access your account.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="email-login">Email</Label>
                    <Input id="email-login" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required/>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="password-login">Password</Label>
                    <Input id="password-login" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required/>
                </div>
                <Button className="w-full !mt-6" type="submit">Log In</Button>
                </CardContent>
            </form>
          </Card>
        </TabsContent>
        <TabsContent value="signup">
          <Card>
            <form onSubmit={handleSignup}>
                <CardHeader>
                <CardTitle>Create Account</CardTitle>
                <CardDescription>Join SkinSense to save your results and track your progress.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="name-signup">Name</Label>
                    <Input id="name-signup" placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)} required/>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="email-signup">Email</Label>
                    <Input id="email-signup" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required/>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="password-signup">Password</Label>
                    <Input id="password-signup" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required/>
                </div>
                <Button className="w-full !mt-6" type="submit">Create Account</Button>
                </CardContent>
            </form>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
