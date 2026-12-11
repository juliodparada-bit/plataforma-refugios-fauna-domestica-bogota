import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { api } from '../api';
import { Catalogo } from './Catalogo';

vi.mock('../api', () => ({
  api: {
    localidades: vi.fn().mockResolvedValue([]),
    catalogo: vi.fn().mockResolvedValue([]),
    preguntarHistorias: vi.fn(),
  },
}));

const props = {
  alAbrir: vi.fn(),
  alEntidad: vi.fn(),
  alRegistro: vi.fn(),
  alInicio: vi.fn(),
  mostrarCta: false,
};

describe('pregunta a las historias', () => {
  it('muestra la respuesta y abre la ficha de la fuente', async () => {
    vi.mocked(api.preguntarHistorias).mockResolvedValue({
      pregunta: 'convive con gatos',
      respuesta: 'La historia publicada que más se parece es la de Luna (canino, Kennedy): «Llegó flaca del humedal».',
      fuentes: [
        {
          id: 'luna',
          nombre: 'Luna',
          especie: 'canino',
          localidad: 'Kennedy',
          historia: 'Llegó flaca del humedal.',
          similitud: 0.4,
        },
      ],
    });
    const user = userEvent.setup();
    render(<Catalogo {...props} />);

    await user.type(screen.getByPlaceholderText(/conviva con gatos/i), 'convive con gatos');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(api.preguntarHistorias).toHaveBeenCalledWith('convive con gatos');
    expect(await screen.findByText(/humedal/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Luna' }));
    expect(props.alAbrir).toHaveBeenCalledWith('luna');
  });
});
