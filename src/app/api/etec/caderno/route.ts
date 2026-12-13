import {acesso,pedido} from '@/server/caderno';
export async function GET(){return acesso('etec939');}
export async function POST(req:Request){return pedido(req,'etec939');}
