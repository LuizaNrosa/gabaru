import { Breadcrumbs } from "@/components/breadcrumbs";

export function ExamBreadcrumbs({ bank, label, edition, title }: {
  bank: string; label: string; edition: string; title: string;
}) {
  const hub = "/provas/" + bank;
  return <Breadcrumbs items={[
    { nome: "Início", caminho: "/" }, { nome: "Provas", caminho: "/provas" },
    { nome: label, caminho: hub }, { nome: title, caminho: hub + "/" + edition },
  ]} />;
}
