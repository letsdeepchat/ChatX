
"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { GoogleAuthProvider, signInWithRedirect, getRedirectResult, RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from "firebase/auth";
import { auth } from "@/firebase";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { countries } from "@/lib/countries";


const GoogleIcon = () => (
    <svg className="mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48px" height="48px">
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
        <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C39.99,35.632,44,29.5,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
    </svg>
);


export default function LoginPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [countryCode, setCountryCode] = useState("+91");
  const [localPhoneNumber, setLocalPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [error, setError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.push("/");
    }
  }, [user, loading, router]);
  
  useEffect(() => {
    setAuthLoading(true);
    getRedirectResult(auth)
      .then((result) => {
        if (result) {
          // User is signed in. The `user` object in the auth context will update.
        }
      })
      .catch((error) => {
        setError(error.message);
        console.error("Error getting redirect result:", error);
      }).finally(() => {
        setAuthLoading(false);
      });
  }, []);

  const generateRecaptcha = () => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible',
        'callback': (response: any) => {
          // reCAPTCHA solved, allow signInWithPhoneNumber.
        }
      });
    }
  }

  const handlePhoneSignIn = async () => {
    setError("");
    const fullPhoneNumber = `${countryCode}${localPhoneNumber}`;
    if (!localPhoneNumber.trim()) {
        setError("Please enter a phone number.");
        return;
    }
    
    setAuthLoading(true);
    generateRecaptcha();
    
    try {
        const appVerifier = window.recaptchaVerifier;
        const result = await signInWithPhoneNumber(auth, fullPhoneNumber, appVerifier);
        setConfirmationResult(result);
    } catch (error: any) {
        setError(error.message);
        console.error("Error signing in with phone number:", error);
    } finally {
        setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
      setError("");
      if (!otp.trim()) {
          setError("Please enter the OTP.");
          return;
      }
      if (!confirmationResult) {
          setError("Something went wrong. Please try sending the OTP again.");
          return;
      }
      
      setAuthLoading(true);
      try {
          await confirmationResult.confirm(otp);
          // router.push will be handled by the useEffect
      } catch (error: any) {
          setError(error.message);
          console.error("Error verifying OTP:", error);
      } finally {
          setAuthLoading(false);
      }
  }


  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      setError("");
      setAuthLoading(true);
      await signInWithRedirect(auth, provider);
      // No need to push to router here, Firebase handles the redirect.
    } catch (error: any) => {
      setError(error.message);
      setAuthLoading(false);
      console.error("Error signing in with Google: ", error);
    }
  };

  if (loading || user || authLoading) {
     return (
      <div className="h-dvh w-screen flex items-center justify-center p-0 m-0 overflow-hidden bg-background">
        <div className="flex items-center space-x-4">
          <div className="space-y-2">
            <p>Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">ConnectSphere</CardTitle>
          <CardDescription>Sign in to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <div id="recaptcha-container"></div>
          <div className="space-y-4">
            <Button variant="outline" className="w-full" onClick={handleGoogleSignIn}>
             <GoogleIcon />
              Sign in with Google
            </Button>
            
            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">
                        Or with phone number
                    </span>
                </div>
            </div>

            {!confirmationResult ? (
                <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <div className="flex gap-2">
                        <Select value={countryCode} onValueChange={setCountryCode}>
                          <SelectTrigger className="w-[120px]">
                            <SelectValue placeholder="Country" />
                          </SelectTrigger>
                          <SelectContent>
                            {countries.map(country => (
                              <SelectItem key={country.code} value={country.dial_code}>
                                <div className="flex items-center gap-2">
                                  <span>{country.flag}</span>
                                  <span>{country.dial_code}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Input
                            id="phone"
                            type="tel"
                            placeholder="Phone number"
                            value={localPhoneNumber}
                            onChange={(e) => setLocalPhoneNumber(e.target.value)}
                        />
                      </div>
                    </div>
                     <Button className="w-full" onClick={handlePhoneSignIn} disabled={!localPhoneNumber}>
                        Continue with Phone
                    </Button>
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="otp">Enter OTP</Label>
                         <Input
                            id="otp"
                            type="text"
                            placeholder="6-digit code"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                        />
                    </div>
                    <Button className="w-full" onClick={handleVerifyOtp} disabled={!otp}>
                        Verify OTP
                    </Button>
                </div>
            )}
            {error && <p className="text-sm text-destructive mt-2">{error}</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
