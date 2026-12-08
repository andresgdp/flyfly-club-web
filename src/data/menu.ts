// Transcribed from MATERIAL/Menú/Menu 1.png and Menu 2.png (carta oficial Fly Fly).
// Prices in miles de COP as printed ("$ 26 k" = 26.000). Photo keys map to src/assets/menu/<key>.webp.

export type Dish = { name: string; price: number; desc?: string; photo?: string };
export type Course = { id: string; title: string; tagline: string; items: Dish[]; group?: 'comida' | 'bebidas' };

export const menu: Course[] = [
  {
    id: 'para-empezar', title: 'Para empezar', tagline: 'Selección de entradas para despertar el paladar', group: 'comida',
    items: [
      { name: 'Costilla', price: 26, photo: 'costilla' },
      { name: 'Chorizo', price: 14 },
      { name: 'Ceviche de chicharrón', price: 14, photo: 'ceviche-chicharron' },
      { name: 'Bombones de pollo (4 und)', price: 16, photo: 'bombones-pollo' },
    ],
  },
  {
    id: 'sandwiches', title: 'Sandwiches', tagline: 'Preparados para disfrutar en cualquier momento', group: 'comida',
    items: [
      { name: 'Roast beef', price: 40, photo: 'sandwich-roast-beef', desc: 'Pan orégano, lomo madurado, acompañado de queso cottage, cebollín con salsa de soya aromatizada con naranja, rúgula, tomate y mozzarella de búfala.' },
      { name: 'Cerdo dulce', price: 38, photo: 'sandwich-cerdo-dulce', desc: 'Pan orégano, jamón de pierna dulce hecho en casa, mayo parmesano, cottage con uchuvas caramelizadas con rúgula y tomate.' },
      { name: 'Chorizo', price: 35, photo: 'sandwich-chorizo', desc: 'Pan orégano, chorizo gourmet con toque picante, chimichurri, salsa de cilantro de la casa, piña asada, mozzarella, rúgula y tomate.' },
      { name: 'Cerdo especies', price: 35, photo: 'sandwich-cerdo-especies', desc: 'Pan orégano, jamón de pierna en especias hecho en casa, cremoso de miel y curry, con puré de maduro, rúgula y tomate.' },
      { name: 'Siciliano', price: 35, photo: 'sandwich-siciliano', desc: 'Pan orégano, pollo o carne de lentejas, cebolla y champiñones salteados, zanahorias al horno, rúgula, burrata y tomates secos.' },
    ],
  },
  {
    id: 'panaderia', title: 'Panadería', tagline: 'Antojos perfectos para acompañar una buena tarde', group: 'comida',
    items: [
      { name: 'Croissant de mantequilla', price: 10, photo: 'croissant-mantequilla' },
      { name: 'Croissant de chocolate', price: 12, photo: 'croissant-chocolate' },
      { name: 'Croissant red velvet', price: 12, photo: 'croissant-red-velvet' },
      { name: 'Pandebonitos (4 und)', price: 9, photo: 'pandebonitos' },
      { name: 'Cinnamon roll', price: 10, photo: 'cinnamon-roll' },
    ],
  },
  {
    id: 'postres', title: 'Postres', tagline: 'Perfectos para calmar el antojo dulce', group: 'comida',
    items: [
      { name: 'Tarta vasca', price: 17 },
      { name: 'Tentación de chocolate', price: 17 },
    ],
  },
  {
    id: 'calientes', title: 'Bebidas calientes', tagline: 'El complemento perfecto para cada sabor', group: 'bebidas',
    items: [
      { name: 'Capuccino', price: 11 }, { name: 'Latte', price: 9 }, { name: 'Americano', price: 8 },
      { name: 'Espresso', price: 7 }, { name: 'Doble espresso', price: 8 }, { name: 'Chai', price: 14 },
    ],
  },
  {
    id: 'frias', title: 'Bebidas frías', tagline: '', group: 'bebidas',
    items: [
      { name: 'Granizado de milo', price: 18 }, { name: 'Granizado chai', price: 16 }, { name: 'Granizado de café', price: 18 },
      { name: 'Jugo natural de mango en agua', price: 13 }, { name: 'Jugo natural de mango en leche', price: 15 },
    ],
  },
  {
    id: 'sodas', title: 'Sodas italianas', tagline: '', group: 'bebidas',
    items: [
      { name: 'Frutos rojos', price: 19, photo: 'soda-frutos-rojos' },
      { name: 'Frutos amarillos', price: 19, photo: 'soda-frutos-amarillos' },
      { name: 'Lulo', price: 19, photo: 'soda-lulo' },
    ],
  },
  {
    id: 'refrescantes', title: 'Refrescantes', tagline: '', group: 'bebidas',
    items: [
      { name: 'Agua mineral', price: 10 }, { name: 'Agua con gas', price: 10 }, { name: 'Soda Bretaña personal', price: 10 },
      { name: 'Ginger', price: 10 }, { name: 'Coca-Cola', price: 10 }, { name: 'Coca-Cola zero', price: 10 },
      { name: 'Cerveza Club dorada', price: 15 }, { name: 'Cerveza Corona', price: 20 }, { name: 'Stella Artois', price: 20 },
    ],
  },
  {
    id: 'adiciones', title: 'Adiciones', tagline: '', group: 'bebidas',
    items: [
      { name: 'Leche de almendras', price: 4 }, { name: 'Michelado limón sal', price: 3 },
      { name: 'Michelado limón tajín', price: 4 }, { name: 'Zumo de limón', price: 2 },
    ],
  },
];

export const priceK = (k: number) => `$${(k * 1000).toLocaleString('es-CO')}`;
