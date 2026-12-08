// © 2026 Luiza Nascimento Rosa. Todos os direitos reservados.
import indice from '../../../content/apostilas/matematica-etec/indice.json' with {type: 'json'};

const BASE_APOSTILA = '/apostilas/matematica-etec';

const REGRAS_CAPITULO = [
  {
    numero: 11,
    termos: ['pitagoras', 'hipotenusa', 'cateto', 'seno', 'cosseno', 'tangente', 'trigonometria', 'triangulo retangulo'],
  },
  {
    numero: 13,
    termos: ['geometria espacial', 'planificacao', 'paralelepipedo', 'cilindro', 'piramide', 'esfera', 'cubo', 'prisma', 'cone', 'volume', 'capacidade'],
  },
  {
    numero: 12,
    termos: ['perimetro', 'circunferencia', 'area do circulo', 'area total', 'area sombreada', 'trapezio', 'losango', 'paralelogramo', 'figuras planas', 'area'],
  },
  {
    numero: 10,
    termos: ['teorema de tales', 'tales', 'semelhanca de triangulos', 'triangulos semelhantes', 'feixe de paralelas'],
  },
  {
    numero: 9,
    termos: ['poligono', 'poligonos', 'soma dos angulos', 'bissetriz', 'paralelas cortadas', 'angulo', 'angulos', 'diagonais'],
  },
  {
    numero: 8,
    termos: ['2o grau', '2º grau', 'segundo grau', 'bhaskara', 'parabola', 'funcao afim', 'funcao quadratica', 'plano cartesiano', 'equacao quadratica'],
  },
  {
    numero: 7,
    termos: ['potenciacao', 'radiciacao', 'notacao cientifica', 'raiz quadrada', 'radicais', 'potencia de dez', 'potencia de 10'],
  },
  {
    numero: 6,
    termos: ['expressao algebrica', 'expressoes algebricas', 'produto notavel', 'produtos notaveis', 'fatoracao', '1o grau', '1º grau', 'primeiro grau', 'inequacao', 'sistema linear', 'equacao'],
  },
  {
    numero: 5,
    termos: ['probabilidade', 'combinacao', 'permutacao', 'principio fundamental da contagem', 'contagem', 'fatorial'],
  },
  {
    numero: 4,
    termos: ['estatistica', 'media aritmetica', 'media ponderada', 'mediana', 'moda', 'progressao aritmetica', 'tabela de frequencia', 'grafico de setores'],
  },
  {
    numero: 3,
    termos: ['porcentagem', 'percentual', 'juros simples', 'juros', 'desconto', 'acrescimo', 'lucro'],
  },
  {
    numero: 2,
    termos: ['regra de tres', 'escala', 'proporcao', 'proporcional', 'grandezas', 'razao'],
  },
  {
    numero: 1,
    termos: ['fracao', 'fracoes', 'mmc', 'mdc', 'numero primo', 'numeros primos', 'divisibilidade', 'diagrama de venn', 'conjuntos numericos'],
  },
];

function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function contemTermo(textoNormalizado, termo) {
  const termoNorm = normalizar(termo);
  const escapado = termoNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9])${escapado}([^a-z0-9]|$)`, 'i').test(textoNormalizado);
}

/**
 * Gera CTA contextual ligando questões da ETEC à Apostila de Matemática ETEC
 * (e ao capítulo exato quando a questão pertence à matemática).
 *
 * @param {{banca:string,disciplina?:string,assunto?:string,tema?:string,enunciado?:string}} q
 */
export function ctaApostilaParaQuestao(q) {
  if (!q || q.banca !== 'etec') return null;

  const capitulos = indice.capitulos;
  const amostra = capitulos.find((c) => c.numero === 1) ?? capitulos[0];
  const amostraHref = `${BASE_APOSTILA}/${amostra.slug}`;

  const podeCasarMatematica = !q.disciplina || q.disciplina === 'matematica' || q.disciplina === 'a-classificar';
  let capituloCasado = null;

  if (podeCasarMatematica) {
    const texto = normalizar([q.assunto, q.tema, q.enunciado].filter(Boolean).join(' '));
    for (const regra of REGRAS_CAPITULO) {
      if (regra.termos.some((termo) => contemTermo(texto, termo))) {
        capituloCasado = capitulos.find((c) => c.numero === regra.numero) ?? null;
        break;
      }
    }
    if (!capituloCasado && q.disciplina === 'matematica') {
      capituloCasado = amostra;
    }
  }

  if (capituloCasado) {
    return {
      titulo: `Domine esse assunto: Capítulo ${capituloCasado.numero} — ${capituloCasado.titulo}`,
      descricao: `Na Apostila de Matemática ETEC (${capitulos.length} capítulos, R$ 15,00 no Pix), este tema é explicado passo a passo com exemplos, exercícios de fixação e questões oficiais comentadas.`,
      ctaTexto: 'Ver a Apostila de Matemática ETEC',
      href: BASE_APOSTILA,
      amostraTexto: 'Ler o Capítulo 1 grátis',
      amostraHref,
      capitulo: {
        numero: capituloCasado.numero,
        slug: capituloCasado.slug,
        titulo: capituloCasado.titulo,
      },
    };
  }

  return {
    titulo: 'Estudando para o Vestibulinho ETEC?',
    descricao: `Conheça a Apostila de Matemática completa para a ETEC: ${capitulos.length} capítulos do zero até a prova, com exemplos resolvidos e gabarito comentado. Pagamento único de R$ 15,00 no Pix.`,
    ctaTexto: 'Ver a Apostila de Matemática ETEC',
    href: BASE_APOSTILA,
    amostraTexto: 'Ler o Capítulo 1 grátis',
    amostraHref,
    capitulo: null,
  };
}
