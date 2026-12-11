/** Recupera historias publicadas y responde solo con esos textos. La raza no entra al índice. */

const PARADA = new Set([
  'de', 'la', 'el', 'los', 'las', 'un', 'una', 'unos', 'unas', 'y', 'o', 'en', 'con', 'por',
  'para', 'que', 'su', 'sus', 'es', 'se', 'al', 'del', 'si', 'hay', 'como', 'mas', 'ya',
  'fue', 'esta', 'este', 'son', 'una', 'lo', 'le', 'les', 'me', 'te', 'mi', 'tu', 'the',
]);

const UMBRAL = 0.18;
const TOPE = 2;

export type DocumentoAnimal = {
  id: string;
  nombre: string;
  especie: string;
  localidad: string;
  historia: string;
};

export type FuenteHistoria = DocumentoAnimal & { similitud: number };

export type RespuestaHistorias = {
  pregunta: string;
  respuesta: string;
  fuentes: FuenteHistoria[];
};

export function tokens(texto: string): string[] {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9ñ\s]/g, ' ')
    .split(/\s+/)
    .map((t) => (t.length > 4 && t.endsWith('s') ? t.slice(0, -1) : t))
    .filter((t) => t.length > 2 && !PARADA.has(t));
}

function textoBuscable(doc: DocumentoAnimal): string {
  return `${doc.nombre} ${doc.especie} ${doc.localidad} ${doc.historia}`;
}

function vector(cuentas: Map<string, number>, largo: number, idf: Map<string, number>) {
  const v = new Map<string, number>();
  for (const [t, n] of cuentas) {
    const peso = idf.get(t);
    if (!peso) continue;
    v.set(t, (n / largo) * peso);
  }
  return v;
}

function coseno(a: Map<string, number>, b: Map<string, number>): number {
  let punto = 0;
  let na = 0;
  let nb = 0;
  for (const x of a.values()) na += x * x;
  for (const x of b.values()) nb += x * x;
  if (na === 0 || nb === 0) return 0;
  for (const [t, x] of a) {
    const y = b.get(t);
    if (y) punto += x * y;
  }
  return punto / (Math.sqrt(na) * Math.sqrt(nb));
}

export function recuperar(docs: DocumentoAnimal[], pregunta: string): FuenteHistoria[] {
  const bolsas = docs.map((d) => tokens(textoBuscable(d)));
  const consulta = tokens(pregunta);
  if (!consulta.length || bolsas.every((b) => b.length === 0)) return [];

  const df = new Map<string, number>();
  for (const bolsa of bolsas) {
    for (const t of new Set(bolsa)) df.set(t, (df.get(t) ?? 0) + 1);
  }
  const idf = new Map<string, number>();
  for (const [t, n] of df) idf.set(t, Math.log((docs.length + 1) / (n + 1)) + 1);

  const contar = (lista: string[]) => {
    const m = new Map<string, number>();
    for (const t of lista) m.set(t, (m.get(t) ?? 0) + 1);
    return m;
  };

  const qv = vector(contar(consulta), consulta.length, idf);
  const ranqueados = docs
    .map((doc, i) => {
      const bolsa = bolsas[i];
      const similitud = coseno(qv, vector(contar(bolsa), bolsa.length, idf));
      return { ...doc, similitud: Math.round(similitud * 100) / 100 };
    })
    .filter((f) => f.similitud >= UMBRAL)
    .sort((a, b) => b.similitud - a.similitud);

  return ranqueados.slice(0, TOPE);
}

export function responder(docs: DocumentoAnimal[], pregunta: string): RespuestaHistorias {
  const fuentes = recuperar(docs, pregunta);
  if (!fuentes.length) {
    return {
      pregunta,
      respuesta:
        'Ninguna historia publicada cuenta eso. Pregunta por la convivencia, el día a día o la localidad. La raza no se busca.',
      fuentes: [],
    };
  }
  const citas = fuentes.map(
    (f) => `${f.nombre} (${f.especie}, ${f.localidad}): «${f.historia}»`,
  );
  const respuesta =
    fuentes.length === 1
      ? `La historia publicada que más se parece es la de ${citas[0]}.`
      : `Estas historias publicadas se acercan a lo que preguntas. ${citas.join(' ')}`;
  return { pregunta, respuesta, fuentes };
}
