"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BatikBorderStrip } from "@/components/sidesa/batik-patterns";
import { Landmark, Loader2, AlertCircle, CheckCircle } from "lucide-react";

export function RegisterForm() {
  const { navigate } = useAppStore();
  const [form, setForm] = useState({
    name: "",
    nik: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState("");

  const updateForm = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    // Clear field error on change
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!form.name.trim()) {
      newErrors.name = "Nama lengkap harus diisi";
    }

    if (!form.nik.trim()) {
      newErrors.nik = "NIK harus diisi";
    } else if (!/^\d{16}$/.test(form.nik)) {
      newErrors.nik = "NIK harus terdiri dari 16 digit angka";
    }

    if (!form.email.trim()) {
      newErrors.email = "Email harus diisi";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Format email tidak valid";
    }

    if (!form.password) {
      newErrors.password = "Password harus diisi";
    } else if (form.password.length < 6) {
      newErrors.password = "Password minimal 6 karakter";
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword = "Konfirmasi password harus diisi";
    } else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "Password tidak cocok";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError("");

    if (!validate()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          nik: form.nik,
          email: form.email,
          phone: form.phone || undefined,
          address: form.address || undefined,
          password: form.password,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setSuccess(true);
      } else {
        setApiError(data.error || "Terjadi kesalahan saat mendaftar");
      }
    } catch {
      setApiError("Terjadi kesalahan jaringan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center py-12 px-4">
        <Card className="w-full max-w-md border-amber-200 shadow-sm overflow-hidden">
          <BatikBorderStrip color="amber" className="opacity-40" />
          <CardContent className="p-8 text-center">
            <div className="mx-auto h-16 w-16 bg-amber-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="h-8 w-8 text-amber-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Pendaftaran Berhasil!
            </h2>
            <p className="text-gray-500 mb-6">
              Akun Anda telah berhasil dibuat. Silakan masuk untuk mulai
              menggunakan layanan.
            </p>
            <Button
              onClick={() => navigate("login")}
              className="bg-amber-600 hover:bg-amber-700 text-white font-semibold"
            >
              Masuk Sekarang
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center py-12 px-4">
      <Card className="w-full max-w-md border-amber-200 shadow-sm overflow-hidden">
        <BatikBorderStrip color="amber" className="opacity-40" />
        <CardHeader className="text-center">
          <div className="mx-auto h-14 w-14 bg-gradient-to-br from-amber-600 to-amber-700 rounded-xl flex items-center justify-center mb-4 shadow-md">
            <Landmark className="h-7 w-7 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">Daftar Akun</CardTitle>
          <CardDescription className="text-gray-500">
            Buat akun baru untuk mengakses layanan administrasi
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {apiError && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{apiError}</span>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">
                Nama Lengkap <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                placeholder="Masukkan nama lengkap"
                value={form.name}
                onChange={(e) => updateForm("name", e.target.value)}
                disabled={loading}
                className={
                  errors.name
                    ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                    : "border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                }
              />
              {errors.name && (
                <p className="text-xs text-red-500">{errors.name}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="nik">
                NIK <span className="text-red-500">*</span>
              </Label>
              <Input
                id="nik"
                placeholder="16 digit NIK"
                value={form.nik}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "").slice(0, 16);
                  updateForm("nik", val);
                }}
                disabled={loading}
                maxLength={16}
                className={
                  errors.nik
                    ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                    : "border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                }
              />
              {errors.nik && (
                <p className="text-xs text-red-500">{errors.nik}</p>
              )}
              <p className="text-xs text-gray-400">
                {form.nik.length}/16 digit
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="contoh@email.com"
                value={form.email}
                onChange={(e) => updateForm("email", e.target.value)}
                disabled={loading}
                className={
                  errors.email
                    ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                    : "border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                }
              />
              {errors.email && (
                <p className="text-xs text-red-500">{errors.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">No. HP</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="08xxxxxxxxxx"
                value={form.phone}
                onChange={(e) => updateForm("phone", e.target.value)}
                disabled={loading}
                className="border-amber-200 focus:border-amber-500 focus:ring-amber-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Alamat</Label>
              <Textarea
                id="address"
                placeholder="Masukkan alamat lengkap"
                value={form.address}
                onChange={(e) => updateForm("address", e.target.value)}
                disabled={loading}
                rows={3}
                className="border-amber-200 focus:border-amber-500 focus:ring-amber-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">
                Password <span className="text-red-500">*</span>
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Minimal 6 karakter"
                value={form.password}
                onChange={(e) => updateForm("password", e.target.value)}
                disabled={loading}
                className={
                  errors.password
                    ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                    : "border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                }
              />
              {errors.password && (
                <p className="text-xs text-red-500">{errors.password}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">
                Konfirmasi Password <span className="text-red-500">*</span>
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="Ulangi password"
                value={form.confirmPassword}
                onChange={(e) => updateForm("confirmPassword", e.target.value)}
                disabled={loading}
                className={
                  errors.confirmPassword
                    ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                    : "border-amber-200 focus:border-amber-500 focus:ring-amber-500"
                }
              />
              {errors.confirmPassword && (
                <p className="text-xs text-red-500">{errors.confirmPassword}</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Memproses...
                </>
              ) : (
                "Daftar"
              )}
            </Button>

            <div className="text-center text-sm text-gray-500">
              Sudah punya akun?{" "}
              <button
                type="button"
                onClick={() => navigate("login")}
                className="text-amber-600 hover:text-amber-700 font-medium hover:underline"
              >
                Masuk di sini
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
