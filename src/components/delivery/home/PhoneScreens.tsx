import Image from "next/image";
import type { ReactNode } from "react";
import {
  Bike,
  Building2,
  Check,
  CircleCheck,
  MapPin,
  MousePointer2,
  Package,
  Phone,
  Star,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Mini-interfaces dos 8 passos do template (secção 06), recriadas em HTML.
// São ilustrativas (o telemóvel inteiro tem aria-hidden): nada aqui é um campo real.

function Title({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <div className="mb-4">
      <p className="font-display text-[19px] leading-tight font-extrabold text-ink">{children}</p>
      {sub && <p className="mt-1 text-[12.5px] leading-snug text-muted-fg">{sub}</p>}
    </div>
  );
}

function Cta({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("grid h-11 place-items-center rounded-xl bg-brand text-[14px] font-bold text-ink shadow-cta", className)}>
      {children}
    </div>
  );
}

function Field({ label, value, icon: Icon }: { label: string; value?: string; icon?: typeof MapPin }) {
  return (
    <div className="rounded-xl border border-line bg-white px-3 py-2">
      <p className="text-[10.5px] font-semibold tracking-wide text-muted-fg uppercase">{label}</p>
      <p className={cn("mt-0.5 flex items-center gap-1.5 text-[13px]", value ? "font-medium text-ink" : "text-ink/35")}>
        {Icon && <Icon className="size-3.5 text-brand-strong" />}
        {value ?? "—"}
      </p>
    </div>
  );
}

const Welcome = () => (
  <div className="flex h-full flex-col">
    <div className="relative mb-6 grid h-40 place-items-center overflow-hidden rounded-2xl bg-ink">
      <div className="absolute -top-10 -right-10 size-32 rounded-full bg-brand/25" />
      <div className="absolute -bottom-12 -left-8 size-28 rounded-full bg-brand/15" />
      <Image src="/delivery/brand/logo-be.webp" alt="" width={720} height={324} className="relative h-20 w-auto" />
    </div>
    <Title sub="Entre na plataforma e crie a sua conta em segundos.">Bem-vindo à Banzylo Delivery</Title>
    <div className="mt-auto space-y-2">
      <Cta>Criar conta</Cta>
      <div className="grid h-11 place-items-center rounded-xl border-2 border-ink text-[14px] font-bold text-ink">Entrar</div>
    </div>
  </div>
);

const NewOrder = () => (
  <div>
    <Title sub="O que vamos entregar hoje?">Olá, Ana!</Title>
    <div className="relative rounded-2xl bg-ink p-4 text-white">
      <p className="text-[12px] text-white/60">Nova entrega</p>
      <p className="mt-1 font-display text-[17px] leading-tight font-bold">Recolhemos e entregamos por si</p>
      <Cta className="relative mt-4">
        Pedir Agora
        <MousePointer2 className="animate-float absolute right-6 -bottom-4 size-7 fill-white text-ink" />
      </Cta>
    </div>
    <p className="mt-5 mb-2 text-[11px] font-semibold tracking-wide text-muted-fg uppercase">Último pedido</p>
    <div className="flex items-center gap-3 rounded-xl border border-line p-3">
      <span className="grid size-9 place-items-center rounded-lg bg-brand-soft">
        <Package className="size-4 text-ink" />
      </span>
      <div className="flex-1">
        <p className="text-[13px] font-semibold text-ink">BZ-482913</p>
        <p className="text-[11.5px] text-muted-fg">Talatona → Maianga</p>
      </div>
      <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10.5px] font-bold text-green-700">Entregue</span>
    </div>
  </div>
);

const ChooseService = () => {
  const options = [
    { icon: Bike, title: "Entrega Rápida", text: "Mota · prioridade no percurso", selected: true },
    { icon: Building2, title: "Entrega Empresarial", text: "Volume e recolhas agendadas" },
    { icon: Package, title: "Recolha de Produtos", text: "Buscamos onde estiver" },
    { icon: MapPin, title: "Personalizada", text: "Horário e paragens à medida" },
  ];
  return (
    <div>
      <Title sub="Selecione o tipo de serviço de que precisa.">Escolha o serviço</Title>
      <div className="space-y-2">
        {options.map(({ icon: Icon, ...o }) => (
          <div
            key={o.title}
            className={cn(
              "flex items-center gap-3 rounded-xl border p-3",
              o.selected ? "border-brand bg-brand-soft" : "border-line",
            )}
          >
            <span className={cn("grid size-9 place-items-center rounded-lg", o.selected ? "bg-brand" : "bg-surface-muted")}>
              <Icon className="size-[18px] text-ink" />
            </span>
            <div className="flex-1">
              <p className="text-[13px] font-semibold text-ink">{o.title}</p>
              <p className="text-[11.5px] text-muted-fg">{o.text}</p>
            </div>
            <span className={cn("grid size-5 place-items-center rounded-full border-2", o.selected ? "border-ink bg-ink" : "border-line")}>
              {o.selected && <Check className="size-3 text-brand" strokeWidth={3} />}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const Details = () => (
  <div className="flex h-full flex-col">
    <Title sub="Dê informações completas sobre a sua encomenda.">Detalhes da entrega</Title>
    <div className="space-y-2">
      <Field label="Nome completo" value="Ana Domingos" icon={UserRound} />
      <Field label="Recolha" value="Luanda Centro" icon={MapPin} />
      <Field label="Entrega" value="Maianga, Rua 12" icon={MapPin} />
      <Field label="Telefone" value="+244 9•• ••• •••" icon={Phone} />
    </div>
    <Cta className="mt-auto">Confirmar</Cta>
  </div>
);

const Summary = () => {
  const rows = [
    ["Serviço", "Entrega Rápida"],
    ["Origem", "Luanda Centro"],
    ["Destino", "Maianga"],
    ["Volume", "1 caixa · até 5 kg"],
  ];
  return (
    <div className="flex h-full flex-col">
      <Title sub="Reveja as informações e confirme a solicitação.">Resumo do pedido</Title>
      <div className="rounded-2xl border border-line">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between border-b border-line px-4 py-2.5 text-[13px] last:border-0">
            <span className="text-muted-fg">{k}</span>
            <span className="font-semibold text-ink">{v}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-baseline justify-between rounded-2xl bg-ink px-4 py-3 text-white">
        <span className="text-[12.5px] text-white/70">Total estimado</span>
        <span className="font-display text-xl font-extrabold text-brand">1.500 Kz</span>
      </div>
      <Cta className="mt-auto">Confirmar Pedido</Cta>
    </div>
  );
};

const Tracking = () => (
  <div>
    <Title sub="Veja o estado da entrega em tempo real.">Acompanhar</Title>
    <div className="relative h-40 overflow-hidden rounded-2xl bg-[#e9edf2]">
      <svg viewBox="0 0 260 160" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
        <g stroke="#fff" strokeWidth="9" fill="none">
          <path d="M-10 40 H270 M-10 115 H270 M60 -10 V170 M170 -10 V170 M-10 160 L120 -10" />
        </g>
        <path d="M30 128 C 70 128, 60 70, 110 62 S 190 50, 215 30" fill="none" stroke="#0b0f14" strokeWidth="4" strokeDasharray="1 8" strokeLinecap="round" />
        <path d="M30 128 C 70 128, 60 70, 110 62" fill="none" stroke="#fcbc15" strokeWidth="5" strokeLinecap="round" />
        <circle cx="30" cy="128" r="7" fill="#0b0f14" />
        <circle cx="110" cy="62" r="11" fill="#fcbc15" stroke="#0b0f14" strokeWidth="3" />
      </svg>
      <MapPin className="absolute top-3 right-6 size-8 fill-brand text-ink" />
    </div>
    <div className="mt-3 flex items-center gap-3 rounded-xl border border-line p-3">
      <span className="grid size-9 place-items-center rounded-full bg-brand">
        <Bike className="size-[18px] text-ink" />
      </span>
      <div className="flex-1">
        <p className="text-[13px] font-bold text-ink">A caminho</p>
        <p className="text-[11.5px] text-muted-fg">Entrega em breve · ~12 min</p>
      </div>
    </div>
    <ol className="mt-3 flex items-center gap-1.5 text-[10.5px] font-semibold">
      {["Recolhido", "Em trânsito", "Entregue"].map((s, i) => (
        <li key={s} className="flex flex-1 flex-col gap-1">
          <span className={cn("h-1.5 rounded-full", i < 2 ? "bg-brand" : "bg-line")} />
          <span className={i < 2 ? "text-ink" : "text-muted-fg"}>{s}</span>
        </li>
      ))}
    </ol>
  </div>
);

const Delivered = () => (
  <div>
    <Title sub="Com segurança e pontualidade.">Encomenda entregue</Title>
    <div className="relative h-44 overflow-hidden rounded-2xl">
      <Image src="/delivery/flow/etapa-4.webp" alt="" fill sizes="280px" className="object-cover" />
    </div>
    <div className="mt-3 flex items-center gap-3 rounded-xl bg-green-50 p-3">
      <CircleCheck className="size-8 fill-green-500 text-white" />
      <div>
        <p className="text-[13px] font-bold text-green-800">Entregue com sucesso</p>
        <p className="text-[11.5px] text-green-700">Recebido por Ana às 14:32</p>
      </div>
    </div>
  </div>
);

const Review = () => (
  <div className="flex h-full flex-col items-center text-center">
    <CircleCheck className="mt-2 size-16 fill-green-500 text-white" />
    <p className="mt-4 font-display text-[19px] font-extrabold text-ink">Como foi a sua entrega?</p>
    <p className="mt-1 text-[12.5px] text-muted-fg">Partilhe a sua experiência e ajude-nos a melhorar.</p>
    <div className="mt-4 flex gap-1.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className="size-8 fill-brand text-brand-strong" />
      ))}
    </div>
    <div className="mt-4 w-full rounded-xl border border-line p-3 text-left text-[13px] text-ink/70">
      Excelente serviço, muito rápido!
    </div>
    <Cta className="mt-auto w-full">Enviar Avaliação</Cta>
  </div>
);

export const phoneScreens = [Welcome, NewOrder, ChooseService, Details, Summary, Tracking, Delivered, Review];
