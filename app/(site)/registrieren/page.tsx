import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/site/auth-shell";
import { getCurrentTester } from "@/lib/auth/session";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "100 % kostenlos eintragen",
  description: "Trag dich kostenlos bei TesterHero ein und hinterlege deine Adresse. Mit etwas Glück bekommst du ein Überraschungspaket, das du behalten darfst.",
};

export default async function RegisterPage() {
  if (await getCurrentTester()) redirect("/konto");
  return (
    <AuthShell
      wide
      title="100 % kostenlos eintragen"
      subtitle="Kein Abo, keine Zahlungsdaten. Deine Adresse brauchen wir nur, falls wir dir ein Paket schicken."
      footer={
        <>
          Schon ein Konto?{" "}
          <Link href="/anmelden" className="font-semibold text-coral-600 hover:text-coral-700">
            Hier einloggen
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
