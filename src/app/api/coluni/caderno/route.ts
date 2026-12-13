import {acesso,pedido} from '@/server/caderno';
export async function GET(){return acesso('coluni582');}
export async function POST(req:Request){return pedido(req,'coluni582');}
