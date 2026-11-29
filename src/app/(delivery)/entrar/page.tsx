import type { Metadata } from "next";
import Image from "next/image";
import { Check } from "lucide-react";
import { Container } from "@/components/delivery/ui/Container";
import { Logo } from "@/components/delivery/ui/Logo";
import { LoginForm } from "@/components/delivery/forms/LoginForm";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Entre na sua conta Banzylo Delivery para pedir e acompanhar entregas.",
};

const perks = ["Peça entregas em segundos", "Acompanhe tudo em tempo real", "Histórico de pedidos e faturas"];

export default function LoginPage() {
  return (
    <section className="relative -mt-19 overflow-hidden bg-surface-muted pt-19 lg:-mt-24 lg:pt-24">
      <Container className="grid items-center gap-10 py-12 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <div className="relative hidden overflow-hidden rounded-[32px] bg-ink-950 p-10 text-white lg:block">
          <div aria-hidden className="absolute -top-20 -right-20 size-72 rounded-full bg-brand/20 blur-2xl" />
          <Logo tone="dark" size="lg" href={null} />
          <h1 className="relative mt-10 font-display text-4xl leading-tight font-black">
            Bem-vindo de volta!
          </h1>
          <ul className="relative mt-6 space-y-3">
            {perks.map((p) => (
              <li key={p} className="flex items-center gap-3 text-white/85">
                <span className="grid size-6 place-items-center rounded-full bg-brand">
                  <Check aria-hidden className="size-3.5 text-ink" strokeWidth={3} />
                </span>
                {p}
              </li>
            ))}
          </ul>
          <Image
            src="/delivery/people/cliente-telemovel.webp"
            alt=""
            width={591}
            height={542}
            sizes="420px"
            className="relative -mb-10 mt-10 ml-auto w-[80%]"
          />
        </div>

        <div className="mx-auto w-full max-w-md">
          <h1 className="font-display text-3xl font-black text-ink lg:hidden">Bem-vindo de volta!</h1>
          <LoginForm />
        </div>
      </Container>
    </section>
  );
}
