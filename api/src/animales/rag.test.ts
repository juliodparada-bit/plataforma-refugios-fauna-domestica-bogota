import { recuperar, responder, tokens, type DocumentoAnimal } from './rag';

const luna: DocumentoAnimal = {
  id: 'luna',
  nombre: 'Luna',
  especie: 'canino',
  localidad: 'Kennedy',
  historia:
    'Llegó flaca del humedal. Convive con gatos si hay tiempo de presentación. Necesita medicación continua; el perfil no se oculta.',
};

const mote: DocumentoAnimal = {
  id: 'mote',
  nombre: 'Mote',
  especie: 'felino',
  localidad: 'Engativá',
  historia:
    'Duerme en la ventana y pide comida con un maullido corto. Buen candidato para apartamento tranquilo.',
};

const nube: DocumentoAnimal = {
  id: 'nube',
  nombre: 'Nube',
  especie: 'canino',
  localidad: 'Kennedy',
  historia: 'Ya fue entregado en el piloto local.',
};

describe('recuperar historias publicadas', () => {
  const publicados = [luna, mote];

  it('junta gato con gatos y se queda con Luna', () => {
    const fuentes = recuperar(publicados, 'un perro que conviva con gatos');
    expect(fuentes[0]?.nombre).toBe('Luna');
    expect(fuentes.map((f) => f.nombre)).not.toContain('Nube');
  });

  it('la ventana y el apartamento apuntan a Mote', () => {
    const fuentes = recuperar(publicados, 'felino tranquilo que duerme en la ventana');
    expect(fuentes[0]?.nombre).toBe('Mote');
    expect(fuentes[0]?.localidad).toBe('Engativá');
  });

  it('una raza no recupera a nadie', () => {
    expect(recuperar(publicados, 'pastor alemán de raza pura')).toEqual([]);
  });

  it('una pregunta vacía de sentido no arma tokens', () => {
    expect(tokens('de la y en')).toEqual([]);
    expect(recuperar(publicados, 'de la y en')).toEqual([]);
  });
});

describe('responder solo con lo recuperado', () => {
  it('cita la historia y no inventa otra', () => {
    const r = responder([luna, mote], 'convive con gatos');
    expect(r.fuentes[0]?.nombre).toBe('Luna');
    expect(r.respuesta).toContain('humedal');
    expect(r.respuesta).not.toContain('ventana');
    expect(r.respuesta).not.toContain('Nube');
  });

  it('si nadie publicado coincide, lo dice', () => {
    const r = responder([luna, mote, nube], 'cohete a marte');
    expect(r.fuentes).toEqual([]);
    expect(r.respuesta).toMatch(/Ninguna historia publicada/);
  });
});
