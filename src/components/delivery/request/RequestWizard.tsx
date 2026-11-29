"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Banknote, Check, CircleCheck, Landmark, MapPin, Package, Smartphone } from "lucide-react";
import { Button, ButtonLink } from "@/components/delivery/ui/Button";
import { SelectInput, TextArea, TextInput } from "@/components/delivery/ui/form";
import { icons } from "@/components/delivery/ui/icons";
import { routes, services } from "@/content/delivery";
import { cn } from "@/lib/utils";

const STEPS = ["Serviço", "Endereços", "Encomenda", "Confirmação"];

const SIZES = [
  { id: "pequeno", title: "Pequeno", text: "Documentos, até 2 kg" },
  { id: "medio", title: "Médio", text: "Caixa de sapatos, até 10 kg" },
  { id: "grande", title: "Grande", text: "Várias caixas, até 30 kg" },
];

const PAYMENTS = [
  { id: "numerario", icon: Banknote, title: "Numerário na entrega" },
  { id: "multicaixa", icon: Smartphone, title: "Multicaixa Express" },
  { id: "transferencia", icon: Landmark, title: "Transferência bancária" },
];

// Municípios de Luanda (lista para o seletor).
const AREAS = ["Luanda (centro)", "Belas", "Talatona", "Viana", "Cacuaco", "Cazenga", "Kilamba Kiaxi", "Icolo e Bengo", "Outra província"];

// TODO(integração): preço simulado só para a UI — o valor real vem da API.
function estimate(service: string, size: string) {
  const base = { recolha: 1500, "entrega-rapida": 2000, "entrega-comercial": 1800, personalizadas: 2500 }[service] ?? 1500;
  const extra = { pequeno: 0, medio: 800, grande: 2000 }[size] ?? 0;
  return (base + extra).toLocaleString("pt-PT") + " Kz";
}

type Data = {
  service: string;
  size: string;
  payment: string;
  pickup: string;
  pickupArea: string;
  dropoff: string;
  dropoffArea: string;
};

export function RequestWizard({ initialService }: { initialService?: string }) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState<string | null>(null);
  const [data, setData] = useState<Data>({
    service: services.some((s) => s.slug === initialService) ? initialService! : services[1].slug,
    size: "pequeno",
    payment: "numerario",
    pickup: "",
    pickupArea: AREAS[0],
    dropoff: "",
    dropoffArea: AREAS[0],
  });
  const topRef = useRef<HTMLDivElement>(null);
  const set = (patch: Partial<Data>) => setData((d) => ({ ...d, ...patch }));
  const service = services.find((s) => s.slug === data.service)!;

  function go(next: number) {
    setStep(next);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step < STEPS.length - 1) return go(step + 1);
    // Código de demonstração (sem integração).
    setDone(`BZ-${Math.floor(100000 + Math.random() * 900000)}`);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (done) {
    return (
      <div ref={topRef} role="status" className="mx-auto flex max-w-xl flex-col items-center rounded-[28px] bg-white p-8 text-center shadow-float ring-1 ring-line sm:p-12">
        <CircleCheck aria-hidden className="size-20 fill-green-500 text-white" />
        <h2 className="mt-6 font-display text-3xl font-extrabold text-ink">Pedido confirmado!</h2>
        <p className="mt-2 text-muted-fg">Vamos contactá-lo para confirmar a recolha. Guarde o seu código de rastreio:</p>
        <p className="mt-6 rounded-2xl bg-ink px-6 py-4 font-display text-3xl font-black tracking-wider text-brand">{done}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={`${routes.track}?codigo=${done}`}>Acompanhar encomenda</ButtonLink>
          <Button variant="outline-dark" onClick={() => { setDone(null); setStep(0); }}>
            Fazer outro pedido
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div ref={topRef} className="grid scroll-mt-28 gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
      <form onSubmit={onSubmit} className="rounded-[28px] bg-white p-5 shadow-float ring-1 ring-line sm:p-8">
        <Stepper step={step} />

        <div className="mt-8">
          <StepPanel active={step === 0}>
            <Fieldset legend="Que serviço precisa?">
              <div className="grid gap-3 sm:grid-cols-2">
                {services.map((s) => {
                  const Icon = icons[s.icon];
                  return (
                    <Choice key={s.slug} name="servico" checked={data.service === s.slug} onChange={() => set({ service: s.slug })}>
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand text-ink">
                        <Icon aria-hidden className="size-5" />
                      </span>
                      <span>
                        <span className="block font-semibold text-ink">{s.title}</span>
                        <span className="block text-[13px] text-muted-fg">{s.text}</span>
                      </span>
                    </Choice>
                  );
                })}
              </div>
            </Fieldset>
          </StepPanel>

          <StepPanel active={step === 1}>
            <div className="space-y-8">
              <Fieldset legend="Recolha" icon={<span className="size-3 rounded-full bg-ink" />}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextInput label="Nome de quem entrega *" name="recolha-nome" required autoComplete="name" />
                  <TextInput label="Telefone *" name="recolha-telefone" type="tel" required placeholder="+244 9XX XXX XXX" />
                  <SelectInput label="Município" name="recolha-municipio" options={AREAS} value={data.pickupArea} onChange={(e) => set({ pickupArea: e.target.value })} />
                  <TextInput label="Endereço *" name="recolha-endereco" required placeholder="Rua, número, referência" value={data.pickup} onChange={(e) => set({ pickup: e.target.value })} />
                </div>
              </Fieldset>
              <Fieldset legend="Entrega" icon={<MapPin aria-hidden className="size-4 text-brand-strong" />}>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextInput label="Nome de quem recebe *" name="entrega-nome" required />
                  <TextInput label="Telefone *" name="entrega-telefone" type="tel" required placeholder="+244 9XX XXX XXX" />
                  <SelectInput label="Município" name="entrega-municipio" options={AREAS} value={data.dropoffArea} onChange={(e) => set({ dropoffArea: e.target.value })} />
                  <TextInput label="Endereço *" name="entrega-endereco" required placeholder="Rua, número, referência" value={data.dropoff} onChange={(e) => set({ dropoff: e.target.value })} />
                </div>
              </Fieldset>
            </div>
          </StepPanel>

          <StepPanel active={step === 2}>
            <div className="space-y-8">
              <Fieldset legend="Tamanho da encomenda">
                <div className="grid gap-3 sm:grid-cols-3">
                  {SIZES.map((s, i) => (
                    <Choice key={s.id} name="tamanho" checked={data.size === s.id} onChange={() => set({ size: s.id })} vertical>
                      <Package aria-hidden className="text-ink" style={{ width: 20 + i * 8, height: 20 + i * 8 }} />
                      <span>
                        <span className="block font-semibold text-ink">{s.title}</span>
                        <span className="block text-[13px] text-muted-fg">{s.text}</span>
                      </span>
                    </Choice>
                  ))}
                </div>
              </Fieldset>
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectInput label="Quando?" name="quando" options={["O mais rápido possível", "Hoje, à tarde", "Amanhã", "Agendar outra data"]} />
                <TextInput label="Valor declarado (Kz)" name="valor" inputMode="numeric" placeholder="Opcional" />
                <TextArea label="Descrição e instruções" name="descricao" placeholder="Ex.: frágil, ligar antes de chegar…" wrapperClassName="sm:col-span-2" rows={3} />
              </div>
            </div>
          </StepPanel>

          <StepPanel active={step === 3}>
            <div className="space-y-8">
              <Fieldset legend="Reveja o seu pedido">
                <dl className="divide-y divide-line rounded-2xl ring-1 ring-line">
                  {[
                    ["Serviço", service.title],
                    ["Recolha", [data.pickup, data.pickupArea].filter(Boolean).join(", ")],
                    ["Entrega", [data.dropoff, data.dropoffArea].filter(Boolean).join(", ")],
                    ["Tamanho", SIZES.find((s) => s.id === data.size)!.title],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 px-4 py-3 text-[15px]">
                      <dt className="text-muted-fg">{k}</dt>
                      <dd className="text-right font-semibold text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
                <button type="button" onClick={() => go(0)} className="mt-2 text-sm font-semibold text-ink underline decoration-brand decoration-2 underline-offset-4">
                  Alterar dados
                </button>
              </Fieldset>
              <Fieldset legend="Forma de pagamento">
                <div className="grid gap-3 sm:grid-cols-3">
                  {PAYMENTS.map(({ icon: Icon, ...p }) => (
                    <Choice key={p.id} name="pagamento" checked={data.payment === p.id} onChange={() => set({ payment: p.id })} vertical>
                      <Icon aria-hidden className="size-6 text-ink" />
                      <span className="font-semibold text-ink">{p.title}</span>
                    </Choice>
                  ))}
                </div>
              </Fieldset>
            </div>
          </StepPanel>
        </div>

        <div className="mt-10 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:justify-between">
          {step > 0 ? (
            <Button variant="outline-dark" onClick={() => go(step - 1)}>
              <ArrowLeft aria-hidden />
              Voltar
            </Button>
          ) : (
            <span />
          )}
          <Button type="submit" size="lg">
            {step === STEPS.length - 1 ? "Confirmar Pedido" : "Continuar"}
            {step === STEPS.length - 1 ? <Check aria-hidden /> : <ArrowRight aria-hidden />}
          </Button>
        </div>
      </form>

      <aside aria-label="Resumo do pedido" className="rounded-[28px] bg-ink-950 p-6 text-white lg:sticky lg:top-28">
        <p className="text-[13px] font-bold tracking-[0.14em] text-brand uppercase">Resumo</p>
        <ul className="mt-4 space-y-3 text-[15px]">
          <li className="flex justify-between gap-4">
            <span className="text-white/60">Serviço</span>
            <span className="text-right font-semibold">{service.title}</span>
          </li>
          <li className="flex justify-between gap-4">
            <span className="text-white/60">Tamanho</span>
            <span className="font-semibold">{SIZES.find((s) => s.id === data.size)!.title}</span>
          </li>
          <li className="flex justify-between gap-4">
            <span className="text-white/60">Pagamento</span>
            <span className="text-right font-semibold">{PAYMENTS.find((p) => p.id === data.payment)!.title}</span>
          </li>
        </ul>
        <div className="mt-6 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
          <p className="text-[13px] text-white/60">Total estimado</p>
          <p className="font-display text-3xl font-black text-brand">{estimate(data.service, data.size)}</p>
          <p className="mt-1 text-[12px] text-white/50">Valor indicativo; o valor final é confirmado antes da recolha.</p>
        </div>
        <p className="mt-5 text-[13px] text-white/60">
          Dúvidas? <Link href={routes.contact} className="font-semibold text-white underline decoration-brand underline-offset-4">Fale connosco</Link>
        </p>
      </aside>
    </div>
  );
}

/** Passo inativo: escondido e desativado (mantém os valores e sai da validação). */
function StepPanel({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <fieldset disabled={!active} hidden={!active} className="m-0 min-w-0 border-0 p-0">
      {children}
    </fieldset>
  );
}

function Stepper({ step }: { step: number }) {
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Progresso do pedido">
      {STEPS.map((label, i) => {
        const state = i < step ? "done" : i === step ? "current" : "todo";
        return (
          <li key={label} aria-current={state === "current" ? "step" : undefined} className="flex flex-col gap-2">
            <span className={cn("h-1.5 rounded-full transition-colors", state === "todo" ? "bg-line" : "bg-brand")} />
            <span className={cn("flex items-center gap-1.5 text-[12px] font-semibold sm:text-sm", state === "todo" ? "text-muted-fg" : "text-ink")}>
              <span
                className={cn(
                  "hidden size-6 place-items-center rounded-full text-[11px] font-black sm:grid",
                  state === "done" ? "bg-ink text-brand" : state === "current" ? "bg-brand text-ink" : "bg-surface-muted text-muted-fg",
                )}
              >
                {state === "done" ? <Check aria-hidden className="size-3.5" strokeWidth={3} /> : i + 1}
              </span>
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Fieldset({ legend, icon, children }: { legend: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-4 flex items-center gap-2 font-display text-xl font-extrabold text-ink">
        {icon}
        {legend}
      </legend>
      {children}
    </fieldset>
  );
}

function Choice({
  name,
  checked,
  onChange,
  vertical,
  children,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  vertical?: boolean;
  children: ReactNode;
}) {
  return (
    <label
      className={cn(
        "relative flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand/40",
        vertical ? "flex-col items-start" : "items-center",
        checked ? "border-ink bg-brand-soft" : "border-line hover:border-ink/40",
      )}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {children}
      <span
        aria-hidden
        className={cn(
          "absolute top-3 right-3 grid size-5 place-items-center rounded-full border-2",
          checked ? "border-ink bg-ink" : "border-line bg-white",
        )}
      >
        {checked && <Check className="size-3 text-brand" strokeWidth={3} />}
      </span>
    </label>
  );
}
