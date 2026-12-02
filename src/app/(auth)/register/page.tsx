import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "./register-form";

export const metadata = { title: "Daftar" };

export default function RegisterPage() {
  return (
    <AuthCard
      title="Buat akun"
      subtitle="Daftar untuk menyimpan favorit & mengelola kunjungan."
      footer={
        <span>
          Sudah punya akun?{" "}
          <Link href="/login" className="text-accent-text hover:underline">
            Masuk
          </Link>
        </span>
      }
    >
      <RegisterForm />
    </AuthCard>
  );
}
