import { CatalogHub } from '@/components/catalog-hub';
import { metaPagina } from '@/lib/seo';
export const metadata=metaPagina({titulo:'Vestibulinhos: provas, questões e gabaritos',descricao:'Compare provas anteriores da ETEC, dos Institutos Federais e do COLUNI. Encontre cadernos, gabaritos oficiais e questões por edição.',caminho:'/vestibulinho'});
export default function Page(){return <CatalogHub categoria="vestibulinho"/>;}
