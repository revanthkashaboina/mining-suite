"use client";

import React, { useState, useEffect, useCallback } from "react";
import { signIn, getSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GalleryVerticalEnd } from "lucide-react";
import Image from "next/image";
import logo from "@/public/LMS_Logo.jpg";

// Placeholder theme object (replace with your actual themejson if available)
const themejson = {
  appTheme: {
    primaryBackgroundColor: "#000000", // Default background color
  },
};

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Function to clear URL parameters
  const clearUrlParams = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete("error");
    window.history.replaceState({}, "", url.pathname);
  }, []);

  useEffect(() => {
    // Check if user is already authenticated
    const checkSession = async () => {
      const session = await getSession();
      if (session) {
        router.push("/");
      }
    };
    checkSession();

    // Check for authentication errors from URL parameters
    const errorParam = searchParams.get("error");
    if (errorParam) {
      switch (errorParam) {
        case "Signin":
          setError("User not found. Please contact your administrator to get access.");
          break;
        case "OAuthSignin":
          setError("Error occurred during Google sign-in. Please try again.");
          break;
        case "OAuthCallback":
          setError("Error occurred during Google authentication callback.");
          break;
        case "OAuthCreateAccount":
          setError("Could not create user account. User may not exist in the system.");
          break;
        case "EmailCreateAccount":
          setError("Could not create user account with this email.");
          break;
        case "Callback":
          setError("Error occurred during authentication callback.");
          break;
        case "OAuthAccountNotLinked":
          setError("Account not linked. Please use your registered email method.");
          break;
        case "EmailSignin":
          setError("Error occurred during email sign-in.");
          break;
        case "CredentialsSignin":
          setError("Invalid credentials. Please check your email and password.");
          break;
        case "default":
          setError("An authentication error occurred. Please try again.");
          break;
      }
      setTimeout(clearUrlParams, 100);
    }

    // Store theme in localStorage
    if (typeof window !== "undefined") {
      localStorage.setItem("appTheme", JSON.stringify(themejson.appTheme));
    }
  }, [router, searchParams, clearUrlParams]);

  // Clear error when user starts typing
  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (error) setError("");
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password");
      } else if (result?.ok) {
        // Wait a moment for the session to be established
        setTimeout(async () => {
          const session = await getSession();
          if (session?.user && typeof window !== "undefined") {
            localStorage.setItem("user", JSON.stringify(session.user));
          }
          router.push("/");
          router.refresh();
        }, 100);
      }
    } catch (error) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-muted/40 p-4"
      style={{ backgroundColor: themejson.appTheme.primaryBackgroundColor }}
    >
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto flex items-center justify-center w-full  h-full">
            <Image
              src={logo}
              alt="Company Logo"
              width={200}
              height={200}
            />
          </div>
          <div>
            <CardDescription>Sign in to your account to continue</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                placeholder="admin@miningsuite.com"
                value={email}
                onChange={handleEmailChange}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={handlePasswordChange}
                required
                disabled={loading}
              />
            </div>
            {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
            <Button type="submit"  disabled={loading} className="w-full cursor-pointer">
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
