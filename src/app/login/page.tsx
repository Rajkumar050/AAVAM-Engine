'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  RecaptchaVerifier, 
  signInWithPhoneNumber, 
  ConfirmationResult,
  Auth
} from 'firebase/auth';
import { useAuth, useFirestore } from '@/firebase';
import { AuthInitService } from '@/firebase/services/auth-init-service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Phone, ShieldCheck, ArrowRight, Loader2, RefreshCw, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function LoginPage() {
  const auth = useAuth() as Auth;
  const db = useFirestore();
  const { toast } = useToast();
  const router = useRouter();
  
  const [mounted, setMounted] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);
  const [recaptchaReady, setRecaptchaReady] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Initialize Recaptcha Verifier
  useEffect(() => {
    if (!auth || recaptchaVerifierRef.current || !mounted) return;

    try {
      const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
        callback: () => {
          setErrorMessage(null);
        },
        'expired-callback': () => {
          setErrorMessage('Security verification expired. Please try again.');
        }
      });
      
      recaptchaVerifierRef.current = verifier;
      setRecaptchaReady(true);
    } catch (error: any) {
      console.error('Recaptcha init error:', error);
      setErrorMessage('Failed to initialize the security verification system.');
    }

    return () => {
      if (recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current.clear();
        recaptchaVerifierRef.current = null;
      }
    };
  }, [auth, mounted]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!auth || !recaptchaVerifierRef.current) {
      setErrorMessage('Authentication system is still initializing. Please wait.');
      return;
    }

    setLoading(true);
    try {
      let formattedPhone = phoneNumber.trim();
      if (!formattedPhone.startsWith('+')) {
        formattedPhone = `+91${formattedPhone}`; // Default to India for AAVAM
      }

      if (formattedPhone.length < 12) {
        throw new Error('Please enter a valid phone number.');
      }

      const result = await signInWithPhoneNumber(auth, formattedPhone, recaptchaVerifierRef.current);
      setConfirmationResult(result);
      toast({ 
        title: 'OTP Sent', 
        description: `A verification code has been sent to ${formattedPhone}` 
      });
    } catch (error: any) {
      console.error('OTP Send Error:', error);
      
      let message = 'Failed to send OTP. Please check the number and try again.';
      
      if (error.code === 'auth/too-many-requests') {
        message = 'Too many attempts. This device has been temporarily blocked for security. Please wait 5-10 minutes before trying again.';
      } else if (error.code === 'auth/invalid-phone-number') {
        message = 'The phone number entered is invalid.';
      } else if (error.code === 'auth/captcha-check-failed') {
        message = 'Security verification failed. Please refresh the page.';
      } else if (error.code === 'auth/billing-not-enabled') {
        message = 'Billing is not enabled. Phone Authentication requires the Blaze plan. Please upgrade in the Firebase Console.';
      } else if (error.code === 'auth/operation-not-allowed') {
        if (error.message.includes('region enabled')) {
          message = 'SMS region not enabled. Go to Firebase Console > Auth > Settings > SMS Region Policy and enable your country.';
        } else {
          message = 'Phone Authentication is not enabled. Please enable it in the Firebase Console under Auth > Sign-in method.';
        }
      }

      setErrorMessage(message);
      
      // Reset Recaptcha on error to allow clean retry
      if (recaptchaVerifierRef.current) {
        try {
          recaptchaVerifierRef.current.clear();
        } catch (e) {}
        recaptchaVerifierRef.current = null;
        setRecaptchaReady(false);
        // Small delay to ensure DOM is ready for new recaptcha attachment
        setTimeout(() => {
          if (auth) {
            const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
              size: 'invisible',
            });
            recaptchaVerifierRef.current = verifier;
            setRecaptchaReady(true);
          }
        }, 500);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!confirmationResult || !db) return;

    if (otp.length !== 6) {
      setErrorMessage('Please enter the 6-digit OTP.');
      return;
    }

    setLoading(true);
    try {
      const userCredential = await confirmationResult.confirm(otp);
      const user = userCredential.user;
      
      const authInit = new AuthInitService(db);
      await authInit.initializeNewUser(user.uid, user.phoneNumber || phoneNumber);
      
      toast({ title: 'Success', description: 'Identity authorized. Welcome to the Engine Room.' });
      router.push('/');
    } catch (error: any) {
      console.error('Verification Error:', error);
      setErrorMessage(
        error.code === 'auth/invalid-verification-code' 
          ? 'Incorrect code. Please check and try again.' 
          : 'An unexpected error occurred during verification.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--primary)_0%,_transparent_70%)] opacity-5 pointer-events-none" />
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      
      <Card className="w-full max-w-md border-primary/20 bg-card/50 backdrop-blur-xl shadow-2xl relative z-10">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-2 border border-primary/20 shadow-inner">
            <Phone className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-3xl font-headline font-bold tracking-tight">AAVAM Auth</CardTitle>
          <CardDescription className="text-muted-foreground">
            {confirmationResult 
              ? 'Verification code sent to your device' 
              : 'Authorize your mobile identity to proceed'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {errorMessage && (
            <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive animate-in fade-in slide-in-from-top-1">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Action Required</AlertTitle>
              <AlertDescription className="text-xs">
                {errorMessage}
              </AlertDescription>
            </Alert>
          )}

          {!confirmationResult ? (
            <form onSubmit={handleSendOtp} className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="phone" className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground">Mobile Identity</Label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors">
                    <Phone className="w-full h-full" />
                  </div>
                  <Input 
                    id="phone"
                    placeholder="98765 43210" 
                    className="pl-12 h-14 bg-secondary/20 border-border focus:border-primary/50 transition-all text-lg font-code"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground leading-tight px-1 italic">
                  One-time security code will be dispatched via SMS.
                </p>
              </div>
              <Button 
                type="submit" 
                className="w-full h-14 text-lg font-headline bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 group" 
                disabled={loading || !recaptchaReady}
              >
                {loading ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : (
                  <>
                    Send Secure Link
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="otp" className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground">Security Code</Label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors">
                    <ShieldCheck className="w-full h-full" />
                  </div>
                  <Input 
                    id="otp"
                    placeholder="••••••" 
                    className="pl-12 h-14 bg-secondary/20 border-border focus:border-primary/50 transition-all text-2xl font-code tracking-[0.5em] text-center"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    required
                    maxLength={6}
                    disabled={loading}
                  />
                </div>
              </div>
              <div className="space-y-3">
                <Button type="submit" className="w-full h-14 text-lg font-headline" disabled={loading}>
                  {loading ? <Loader2 className="animate-spin mr-2 h-5 w-5" /> : 'Confirm Identity'}
                </Button>
                <Button 
                  variant="ghost" 
                  type="button"
                  className="w-full h-10 text-xs text-muted-foreground hover:text-primary hover:bg-primary/5" 
                  onClick={() => {
                    setConfirmationResult(null);
                    setOtp('');
                    setErrorMessage(null);
                  }}
                  disabled={loading}
                >
                  <RefreshCw className="w-3 h-3 mr-2" /> Use a different number
                </Button>
              </div>
            </form>
          )}
          
          <div id="recaptcha-container" className="mt-4 flex justify-center scale-90 origin-top"></div>
        </CardContent>
      </Card>
      
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[10px] text-muted-foreground uppercase tracking-[0.3em] font-bold opacity-50">
        AAVAM Shield • Secure Production Environment
      </div>
    </div>
  );
}
