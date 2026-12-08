import {env} from '../env.mjs';
/**
 * Modo "em construção": desligado por padrão após a liberação do site.
 * Para religar o aviso de construção, defina NEXT_PUBLIC_EM_CONSTRUCAO=1.
 */
export const EM_CONSTRUCAO = env.NEXT_PUBLIC_EM_CONSTRUCAO === "1";
