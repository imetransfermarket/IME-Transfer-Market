"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, Lock, Mail } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Check if already logged in
  useEffect(() => {
    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        router.push("/admin");
      }
    };
    checkSession();
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    console.log("Attempting login with:", email);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword(
        {
          email,
          password,
        },
      );

      console.log("Login response:", { data, authError });

      if (authError) {
        console.error("Auth Error:", authError);
        console.error("Error code:", authError.status);
        setError(
          authError.message === "Invalid login credentials"
            ? `Email atau password salah! (Status: ${authError.status})`
            : authError.message,
        );
        setLoading(false);
        return;
      }

      if (data.user) {
        console.log("User logged in:", data.user.id);

        // Check if user has admin role
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .single();

        console.log("Profile check:", { profile, profileError });

        if (profileError || profile?.role !== "admin") {
          setError("Anda tidak memiliki akses admin!");
          await supabase.auth.signOut();
          setLoading(false);
          return;
        }

        router.push("/admin");
      }
    } catch (err) {
      console.error("Login exception:", err);
      setError("Terjadi kesalahan. Silakan coba lagi.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Shield className="w-12 h-12 text-red-500" />
            <div className="text-left">
              <div className="text-2xl font-bold text-white">
                IME<span className="text-red-600"> Roleplay</span>
              </div>
              <div className="text-lg text-orange-500">Admin Login</div>
            </div>
          </div>
        </div>

        {/* Login Card */}
        <Card className="bg-slate-900 border-red-600">
          <CardHeader className="text-center">
            <CardTitle className="text-white text-xl flex items-center justify-center gap-2">
              <Lock className="w-5 h-5 text-red-500" />
              Login Admin
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              {error && (
                <div className="p-3 bg-red-900/50 border border-red-600 rounded-lg text-red-200 text-sm text-center">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-300">
                  Email
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setEmail(e.target.value)
                    }
                    placeholder="admin@example.com"
                    className="bg-slate-800 border-slate-700 text-white pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-300">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setPassword(e.target.value)
                    }
                    placeholder="Masukkan password"
                    className="bg-slate-800 border-slate-700 text-white pl-10"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white"
                disabled={loading}
              >
                {loading ? "Loading..." : "Login"}
              </Button>
            </form>

            <div className="mt-6 p-4 bg-slate-800 rounded-lg">
              <p className="text-sm text-gray-400 text-center">
                Masuk dengan akun admin Supabase Anda.
              </p>
              <p className="text-xs text-gray-500 text-center mt-2">
                Pastikan user memiliki role &quot;admin&quot; di tabel profiles.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Back to home */}
        <div className="text-center mt-6">
          <a
            href="/"
            className="text-gray-400 hover:text-white text-sm transition-colors"
          >
            ← Kembali ke Website
          </a>
        </div>
      </div>
    </div>
  );
}
