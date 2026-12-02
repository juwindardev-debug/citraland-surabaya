import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "./login-form";

export const metadata = { title: "Masuk" };

export default function LoginPage() {
  return (
    <AuthCard
      title="Masuk"
      subtitle="Kelola kunjungan dan prospek Anda."
      footer={
        <span>
          Belum punya akun?{" "}
          <Link href="/register" className="text-accent-text hover:underline">
            Daftar
          </Link>
        </span>
      }
    >
      <LoginForm />
    </AuthCard>
  );
}
