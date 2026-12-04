import { CatalogHub } from '@/components/catalog-hub';
import { metaPagina } from '@/lib/seo';
export const metadata=metaPagina({titulo:'Vestibulares: provas, questões e gabaritos',descricao:'Encontre provas anteriores de FUVEST, Unicamp, Unesp, UERJ e outros vestibulares. Consulte cadernos oficiais e gabaritos por banca.',caminho:'/vestibulares'});
export default function Page(){return <CatalogHub categoria="vestibulares"/>;}
