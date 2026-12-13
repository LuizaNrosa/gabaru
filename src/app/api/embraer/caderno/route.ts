import {acesso,pedido} from '@/server/caderno';
export async function GET(){return acesso('embraer580');}
export async function POST(req:Request){return pedido(req,'embraer580');}
