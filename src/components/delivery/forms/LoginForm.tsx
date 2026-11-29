"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Info } from "lucide-react";
import { Button } from "@/components/delivery/ui/Button";
import { Field, TextInput, inputStyles } from "@/components/delivery/ui/form";
import { contact, routes } from "@/content/delivery";
import { cn } from "@/lib/utils";

/** Entrar — só UI: ao submeter avisa que a área de cliente ainda não está ligada. */
export function LoginForm() {
  const [show, setShow] = useState(false);
  const [notice, setNotice] = useState(false);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setNotice(true);
      }}
      className="mt-6 space-y-5 rounded-[28px] bg-white p-6 shadow-float ring-1 ring-line sm:p-8 lg:mt-0"
    >
      <div>
        <h2 className="font-display text-2xl font-extrabold text-ink">Entrar na sua conta</h2>
        <p className="mt-1 text-[15px] text-muted-fg">Use o seu telefone ou email.</p>
      </div>

      <TextInput label="Telefone ou email" name="utilizador" required autoComplete="username" placeholder="+244 9XX XXX XXX" />
      <Field label="Palavra-passe">
        {(id) => (
          <div className="relative">
            <input id={id} name="senha" type={show ? "text" : "password"} required autoComplete="current-password" className={cn(inputStyles, "h-12 pr-12")} />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? "Esconder palavra-passe" : "Mostrar palavra-passe"}
              className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted-fg hover:bg-surface-muted hover:text-ink"
            >
              {show ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
            </button>
          </div>
        )}
      </Field>

      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2 text-ink">
          <input type="checkbox" className="size-4 accent-ink" />
          Lembrar-me
        </label>
        <Link href={routes.contact} className="font-semibold text-ink underline decoration-brand decoration-2 underline-offset-4">
          Esqueci-me da palavra-passe
        </Link>
      </div>

      {notice && (
        <p role="status" className="flex gap-2 rounded-xl bg-brand-soft p-3 text-sm text-ink">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
          A área de cliente estará disponível em breve. Para já, faça o seu pedido sem conta ou pelo WhatsApp.
        </p>
      )}

      <Button type="submit" size="lg" className="w-full">
        Entrar
        <ArrowRight aria-hidden />
      </Button>

      <p className="text-center text-sm text-muted-fg">
        Ainda não tem conta?{" "}
        <Link href={routes.request} className="font-semibold text-ink underline decoration-brand decoration-2 underline-offset-4">
          Faça o seu primeiro pedido
        </Link>{" "}
        ou{" "}
        <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline decoration-brand decoration-2 underline-offset-4">
          fale connosco
        </a>
        .
      </p>
    </form>
  );
}
