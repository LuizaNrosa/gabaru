import { CatalogHub } from '@/components/catalog-hub';
import { metaPagina } from '@/lib/seo';
export const metadata=metaPagina({titulo:'ENEM: provas, questões e gabaritos',descricao:'Consulte cadernos do ENEM por edição, confira gabaritos oficiais e pratique questões de Linguagens, Humanas, Natureza e Matemática.',caminho:'/enem'});
export default function Page(){return <CatalogHub categoria="enem"/>;}
