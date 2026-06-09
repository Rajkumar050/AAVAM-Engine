'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  RecaptchaVerifier, 
  signInWithPhoneNumber, 
  ConfirmationResult 
} from 'firebase/auth';
import { useAuth, useFirestore } from '@/firebase';
import { AuthInitService } from '@/firebase/services/auth-init-service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Phone, ShieldCheck, ArrowRight, Loader2, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const auth = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);
  const [recaptchaReady, setRecaptchaReady] = useState(false);

  // Initialize Recaptcha Verifier
  useEffect(() => {
    if (!auth || recaptchaVerifierRef.current) return;

    try {
      const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
        callback: () => {
          console.log('Recaptcha resolved');
        },
        'expired-callback': () => {
          toast({
            variant: 'destructive',
            title: 'Recaptcha Expired',
            description: 'Please try sending the code again.'
          });
        }
      });
      recaptchaVerifierRef.current = verifier;
      setRecaptchaReady(true);
    } catch (error: any) {
      console.error('Recaptcha init error:', error);
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'Failed to initialize security verification.'
      });
    }

    return () => {
      if (recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current.clear();
        recaptchaVerifierRef.current = null;
      }
    };
  }, [auth, toast]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !recaptchaVerifierRef.current) {
      toast({
        variant: 'destructive',
        title: 'System Not Ready',
        description: 'Verification system is still loading. Please wait a moment.'
      });
      return;
    }

    setLoading(true);
    try {
      // Basic validation for Indian numbers if no prefix provided
      let formattedPhone = phoneNumber.trim();
      if (!formattedPhone.startsWith('+')) {
        formattedPhone = `+91${formattedPhone}`;
      }

      // Check if number looks valid (at least 10 digits after prefix)
      if (formattedPhone.length < 12) {
        throw new Error('Please enter a valid phone number with area code.');
      }

      const result = await signInWithPhoneNumber(auth, formattedPhone, recaptchaVerifierRef.current);
      setConfirmationResult(result);
      toast({ 
        title: 'OTP Sent', 
        description: `A 6-digit code has been sent to ${formattedPhone}` 
      });
    } catch (error: any) {
      console.error('OTP Send Error:', error);
      
      let message = 'Failed to send OTP. Please check the number and try again.';
      if (error.code === 'auth/invalid-phone-number') message = 'The phone number entered is invalid.';
      if (error.code === 'auth/too-many-requests') message = 'Too many attempts. Please try again later.';
      if (error.code === 'auth/captcha-check-failed') message = 'Security verification failed. Please refresh.';

      toast({ 
        variant: 'destructive', 
        title: 'Error', 
        description: message 
      });
      
      // Reset recaptcha on failure to allow retry
      if (recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current.clear();
        recaptchaVerifierRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult || !db) return;

    if (otp.length !== 6) {
      toast({ variant: 'destructive', title: 'Invalid OTP', description: 'Please enter a 6-digit code.' });
      return;
    }

    setLoading(true);
    try {
      const userCredential = await confirmationResult.confirm(otp);
      const user = userCredential.user;
      
      // Initialize User & Wallet (Client-side profile setup)
      const authInit = new AuthInitService(db);
      await authInit.initializeNewUser(user.uid, user.phoneNumber || phoneNumber);
      
      toast({ title: 'Access Granted', description: 'Welcome to the AAVAM Engine Room.' });
      router.push('/');
    } catch (error: any) {
      console.error('Verification Error:', error);
      toast({ 
        variant: 'destructive', 
        title: 'Verification Failed', 
        description: error.code === 'auth/invalid-verification-code' 
          ? 'The code entered is incorrect. Please try again.' 
          : 'An error occurred during verification.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--primary)_0%,_transparent_70%)] opacity-5 pointer-events-none" />
      
      <Card className="w-full max-w-md border-primary/20 bg-card/50 backdrop-blur-xl shadow-2xl relative">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-2 border border-primary/20 rotate-3 transition-transform hover:rotate-0 duration-300">
            <Phone className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-3xl font-headline font-bold">AAVAM Access</CardTitle>
          <CardDescription className="text-muted-foreground">
            {confirmationResult 
              ? 'Verification code sent to your device' 
              : 'Enter your credentials to enter the command center'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!confirmationResult ? (
            <form onSubmit={handleSendOtp} className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="phone" className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Mobile Identity</Label>
                <div className="relative group">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors">
                    <Phone className="w-full h-full" />
                  </div>
                  <Input 
                    id="phone"
                    placeholder="9876543210" 
                    className="pl-10 h-12 bg-secondary/30 border-border focus:border-primary/50 transition-all text-lg font-code"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground leading-tight px-1">
                  We will send a one-time verification code. Standard carrier rates may apply.
                </p>
              </div>
              <Button 
                type="submit" 
                className="w-full h-12 text-lg font-headline bg-primary hover:bg-primary/90" 
                disabled={loading || !recaptchaReady}
              >
                {loading ? <Loader2 className="animate-spin mr-2" /> : <ArrowRight className="mr-2 h-5 w-5" />}
                Send Secure Link
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="otp" className="text-xs uppercase tracking-widest font-bold text-muted-foreground">Verification Code</Label>
                <div className="relative group">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors">
                    <ShieldCheck className="w-full h-full" />
                  </div>
                  <Input 
                    id="otp"
                    placeholder="••••••" 
                    className="pl-10 h-12 bg-secondary/30 border-border focus:border-primary/50 transition-all text-2xl font-code tracking-[0.5em] text-center"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    required
                    maxLength={6}
                    disabled={loading}
                    autoFocus
                  />
                </div>
              </div>
              <div className="space-y-3">
                <Button type="submit" className="w-full h-12 text-lg font-headline" disabled={loading}>
                  {loading ? <Loader2 className="animate-spin mr-2" /> : 'Authorize Identity'}
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full h-10 text-xs text-muted-foreground hover:text-primary hover:bg-primary/5" 
                  onClick={() => {
                    setConfirmationResult(null);
                    setOtp('');
                  }}
                  disabled={loading}
                >
                  <RefreshCw className="w-3 h-3 mr-2" /> Use a different number
                </Button>
              </div>
            </form>
          )}
          
          {/* Recaptcha Anchor */}
          <div id="recaptcha-container" className="mt-4 flex justify-center"></div>
        </CardContent>
      </Card>
      
      <div className="absolute bottom-8 text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-bold">
        Production Environment • Protected by AAVAM Shield
      </div>
    </div>
  );
}
