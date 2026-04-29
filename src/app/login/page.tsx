"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { login } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Plane, Shield, Lock, Eye, EyeOff, AlertTriangle } from 'lucide-react';


export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const result = await login({ email, password });
      
      if (result.success && result.user) {
        // Redirect based on role
        switch (result.user.role) {
          case 'trainee':
            router.push('/trainee/dashboard');
            break;
          case 'instructor':
            router.push('/instructor/dashboard');
            break;
          case 'admin':
            router.push('/admin/dashboard');
            break;
          default:
            router.push('/trainee/dashboard');
        }
      } else {
        setError(result.error || 'Login failed');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-background iaf-grid-pattern flex items-center justify-center p-4">
      {/* Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-64 h-64 bg-af-orange/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-af-blue/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-8 items-center relative z-10">
        {/* Left Side - Branding */}
        <div className="hidden lg:flex flex-col items-center text-center space-y-6">
          <div className="relative">
            <div className="w-32 h-32 rounded-full bg-af-orange/10 flex items-center justify-center border border-af-orange/20">
              <div className="w-24 h-24 rounded-full bg-af-orange/20 flex items-center justify-center">
                <Plane className="w-14 h-14 text-af-orange" />
              </div>
            </div>
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-iaf-success rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
          </div>
          
          <div>
            <h1 className="text-5xl font-bold text-af-navy mb-2" style={{ fontFamily: "'Noto Sans Devanagari', sans-serif" }}>
              भारतीय वायु सेना
            </h1>
            <h2 className="text-2xl font-semibold text-af-blue iaf-text-glow tracking-wider">
              INDIAN AIR FORCE
            </h2>
          </div>
          
          <div className="space-y-2">
            <h3 className="text-xl font-medium text-af-navy/90">
              Global Training Intelligence Platform
            </h3>
            <p className="text-sm text-af-midnight/60 max-w-md">
              Advanced AI-driven training system for aircraft systems, digital twins, 
              and mission simulations. Secure, scalable, and mission-ready.
            </p>
          </div>

          <div className="flex items-center gap-4 pt-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-iaf-success/10 border border-iaf-success/30 rounded-lg">
              <Shield className="w-5 h-5 text-iaf-success" />
              <span className="text-sm text-iaf-success font-medium">Defense Grade Security</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-iaf-cyan/5 border border-af-blue/20 rounded-lg">
              <Lock className="w-5 h-5 text-af-blue" />
              <span className="text-sm text-af-blue font-medium">Encrypted</span>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <Card className="bg-white border-af-gray-light shadow-2xl">
          <CardHeader className="space-y-1">
            <div className="flex items-center justify-center lg:hidden mb-4">
              <div className="w-16 h-16 rounded-full bg-af-orange/20 flex items-center justify-center">
                <Plane className="w-8 h-8 text-af-orange" />
              </div>
            </div>
            <CardTitle className="text-2xl text-center text-af-navy">
              Secure Login
            </CardTitle>
            <CardDescription className="text-center text-af-midnight/60">
              Enter your credentials to access the training platform
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive" className="bg-iaf-alert/10 border-iaf-alert/50">
                <AlertTriangle className="w-4 h-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-af-navy/80">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@iaf.gov.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="off"
                  className="bg-white border-af-gray-light text-af-navy placeholder:text-af-midnight/40 focus:border-af-blue focus:ring-af-blue/20"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-af-navy/80">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="off"
                    className="bg-white border-af-gray-light text-af-navy placeholder:text-af-midnight/40 focus:border-af-blue focus:ring-af-blue/20 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-af-midnight/50 hover:text-af-navy"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-af-gray-light bg-white text-af-blue focus:ring-af-blue/20"
                  />
                  <span className="text-sm text-af-midnight/60">Remember me</span>
                </label>
                <a href="#" className="text-sm text-af-blue hover:text-af-midnight">
                  Forgot password?
                </a>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-af-blue hover:bg-af-midnight text-white font-semibold"
              >
                {isLoading ? 'Authenticating...' : 'Sign In'}
              </Button>
            </form>


          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <div className="fixed bottom-4 left-0 right-0 text-center">
        <p className="text-xs text-af-midnight/40">
          © 2024 Indian Air Force. All rights reserved. | Classified System - Authorized Personnel Only
        </p>
      </div>
    </div>
  );
}
