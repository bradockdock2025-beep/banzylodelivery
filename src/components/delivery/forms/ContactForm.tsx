"use client";

import { useState } from "react";
import { CircleCheck, Send } from "lucide-react";
import { Button } from "@/components/delivery/ui/Button";
import { SelectInput, TextArea, TextInput } from "@/components/delivery/ui/form";

type Props = { variant?: "contact" | "business" };

/**
 * Formulário de contacto / pedido de proposta. Só UI: ao enviar mostra a
 * confirmação, sem enviar dados (a integração vem depois).
 */
export function ContactForm({ variant = "contact" }: Props) {
  const [sent, setSent] = useState(false);
  const business = variant === "business";

  if (sent) {
    return (
      <div role="status" className="flex flex-col items-center rounded-[28px] bg-white p-10 text-center shadow-float ring-1 ring-line">
        <CircleCheck aria-hidden className="size-16 fill-green-500 text-white" />
        <h3 className="mt-5 font-display text-2xl font-extrabold text-ink">Mensagem recebida!</h3>
        <p className="mt-2 max-w-sm text-muted-fg">
          {business ? "A nossa equipa comercial vai contactá-lo para preparar a sua proposta." : "Vamos responder-lhe o mais rapidamente possível."}
        </p>
        <Button variant="outline-dark" className="mt-7" onClick={() => setSent(false)}>
          Enviar outra mensagem
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
      className="grid gap-5 rounded-[28px] bg-white p-6 shadow-float ring-1 ring-line sm:grid-cols-2 sm:p-9"
    >
      <div className="sm:col-span-2">
        <h3 className="font-display text-2xl font-extrabold text-ink">{business ? "Peça uma proposta" : "Envie-nos uma mensagem"}</h3>
        <p className="mt-1 text-[15px] text-muted-fg">Campos com * são obrigatórios.</p>
      </div>
      <TextInput label="Nome completo *" name="nome" required autoComplete="name" />
      <TextInput label="Telefone *" name="telefone" type="tel" required autoComplete="tel" placeholder="+244 9XX XXX XXX" />
      <TextInput label="Email" name="email" type="email" autoComplete="email" wrapperClassName={business ? "" : "sm:col-span-2"} />
      {business && <TextInput label="Empresa *" name="empresa" required autoComplete="organization" />}
      {business ? (
        <SelectInput
          label="Entregas por mês"
          name="volume"
          options={["Até 50", "50 a 200", "200 a 1000", "Mais de 1000"]}
          wrapperClassName="sm:col-span-2"
        />
      ) : (
        <SelectInput
          label="Assunto"
          name="assunto"
          options={["Informação sobre serviços", "Acompanhamento de encomenda", "Reclamação", "Outro assunto"]}
          wrapperClassName="sm:col-span-2"
        />
      )}
      <TextArea label="Mensagem *" name="mensagem" required wrapperClassName="sm:col-span-2" />
      <div className="sm:col-span-2">
        <Button type="submit" size="lg" className="w-full sm:w-auto">
          Enviar
          <Send aria-hidden />
        </Button>
      </div>
    </form>
  );
}
