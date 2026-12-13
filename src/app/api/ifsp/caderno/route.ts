import {acesso,pedido} from '@/server/caderno';
export async function GET(){return acesso('ifsp300');}
export async function POST(req:Request){return pedido(req,'ifsp300');}
