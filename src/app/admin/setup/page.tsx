"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, UserPlus, Mail, Lock } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function AdminSetupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    console.log("Creating admin user:", email);

    try {
      // 1. Create user in Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      console.log("SignUp response:", { authData, authError });

      if (authError) {
        console.error("Auth Error:", authError);
        setError(authError.message);
        setLoading(false);
        return;
      }

      if (!authData.user) {
        setError("Gagal membuat user");
        setLoading(false);
        return;
      }

      console.log("User created:", authData.user.id);

      // 2. Add user to profiles table with admin role
      const { error: profileError } = await supabase
        .from("profiles")
        .insert({
          id: authData.user.id,
          username: username || email.split("@")[0],
          role: "admin",
        });

      console.log("Profile insert response:", { profileError });

      if (profileError) {
        console.error("Profile Error:", profileError);
        setError(`User created but failed to add admin role: ${profileError.message}`);
        setLoading(false);
        return;
      }

      setSuccess(`Admin user berhasil dibuat!\n\nEmail: ${email}\nUser ID: ${authData.user.id}`);
      
      // Clear form
      setEmail("");
      setPassword("");
      setUsername("");
      
    } catch (err) {
      console.error("Setup exception:", err);
      setError("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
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
              <div className="text-lg text-orange-500">Admin Setup</div>
            </div>
          </div>
        </div>

        {/* Setup Card */}
        <Card className="bg-slate-900 border-red-600">
          <CardHeader className="text-center">
            <CardTitle className="text-white text-xl flex items-center justify-center gap-2">
              <UserPlus className="w-5 h-5 text-red-500" />
              Buat Admin Pertama
            </CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="p-3 bg-red-900/50 border border-red-600 rounded-lg text-red-200 text-sm text-center mb-4">
                {error}
              </div>
            )}

            {success && (
              <div className="p-3 bg-green-900/50 border border-green-600 rounded-lg text-green-200 text-sm text-center mb-4 whitespace-pre-line">
                {success}
              </div>
            )}

            <form onSubmit={handleCreateAdmin} className="space-y-4">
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
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                    placeholder="admin@example.com"
                    className="bg-slate-800 border-slate-700 text-white pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="username" className="text-gray-300">
                  Username (Opsional)
                </Label>
                <div className="relative">
                  <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <Input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
                    placeholder="admin"
                    className="bg-slate-800 border-slate-700 text-white pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-300">
                  Password (min 6 karakter)
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="bg-slate-800 border-slate-700 text-white pl-10"
                    required
                    minLength={6}
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white"
                disabled={loading}
              >
                {loading ? "Creating..." : "Buat Admin User"}
              </Button>
            </form>

            <div className="mt-6 space-y-2">
              <Button
                type="button"
                variant="outline"
                className="w-full border-green-600 text-green-500 hover:bg-green-600 hover:text-white"
                onClick={() => router.push("/admin/login")}
              >
                Ke Halaman Login →
              </Button>
              
              <p className="text-xs text-gray-500 text-center mt-4">
                Pastikan database schema sudah di-run di SQL Editor Supabase.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
