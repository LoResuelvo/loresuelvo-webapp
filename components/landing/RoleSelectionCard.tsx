import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { t } from "@/infrastructure/i18n/translations";

interface RoleColumnProps {
  type: "cliente" | "prestador";
  description: string;
  buttonText: string;
  href: string;
}

export function RoleColumn({
  type,
  description,
  buttonText,
  href,
}: RoleColumnProps) {
  const isCliente = type === "cliente";

  return (
    <div className="flex-1 flex flex-col items-start p-6 md:p-8 text-left group">
      <div
        className={`font-heading text-subtitle font-bold ${
          isCliente ? "text-brand-primary" : "text-brand-secondary"
        }`}
      >
        {isCliente ? t.home.roleSelection.clienteTitle : t.home.roleSelection.tecnicoTitle}
      </div>
      <p className="text-body-lg text-muted-foreground leading-relaxed mt-3 mb-5 md:mb-6 min-h-[3.5rem]">
        {description}
      </p>
      <Link
        href={href}
        className={`inline-flex items-center gap-1.5 text-body-lg font-bold ${
          isCliente
            ? "text-brand-primary group-hover:text-brand-primary/80"
            : "text-brand-secondary group-hover:text-brand-secondary/80"
        } group-hover:gap-2.5 transition-all mt-auto duration-300`}
      >
        {buttonText}{" "}
        <ArrowRight
          size={16}
          className="stroke-[2.5] transition-transform group-hover:translate-x-0.5"
        />
      </Link>
    </div>
  );
}

interface RoleSelectionCardProps {
  clienteDesc: string;
  clienteBtn: string;
  clienteHref: string;
  tecnicoDesc: string;
  tecnicoBtn: string;
  tecnicoHref: string;
}

export default function RoleSelectionCard({
  clienteDesc,
  clienteBtn,
  clienteHref,
  tecnicoDesc,
  tecnicoBtn,
  tecnicoHref,
}: RoleSelectionCardProps) {
  return (
    <Card
      variant="interactive"
      size="none"
      className="w-full max-w-4xl rounded-lg border border-brand-line p-2 sm:p-4 md:p-6 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-brand-line gap-2 md:gap-0 mt-2 relative z-10 cursor-default hover:bg-white hover:border-brand-line"
    >
      <RoleColumn
        type="cliente"
        description={clienteDesc}
        buttonText={clienteBtn}
        href={clienteHref}
      />
      <RoleColumn
        type="prestador"
        description={tecnicoDesc}
        buttonText={tecnicoBtn}
        href={tecnicoHref}
      />
    </Card>
  );
}
