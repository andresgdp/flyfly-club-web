// Single source of commercial truth. Every value here comes from PRODUCT.md
// (sitio actual, Instagram @flyflyclubco, confirmaciones del cliente).

export const contact = {
  phoneDisplay: '315 570 0000',
  phoneHref: 'tel:+573155700000',
  whatsapp: 'https://wa.me/message/UCPWVH3XD26DA1',
  instagram: 'https://www.instagram.com/flyflyclubco/',
  tiktok: 'https://www.tiktok.com/@flyflyclubco',
  facebook: 'https://www.facebook.com/flyflyclubco',
  address: 'Calle 17 N #9N-63, Barrio Granada, Cali',
  bookingUrl: 'https://flyflycolombia.com/producto/reserva/',
};

export const hours = [
  { days: 'Viernes y sábado', open: '4:00 pm', close: '10:00 pm', mrz: 'VIE<SAB<1600<2200' },
  { days: 'Domingo', open: '2:00 pm', close: '8:00 pm', mrz: 'DOM<1400<2000' },
];

export type Plan = {
  id: '01' | '02' | '03' | '04';
  name: string;
  minutes: number;
  price: number;
  /** Nombre exacto del plan en la hoja de reservas (pestaña Configuración). */
  sheet: string;
  line: string;
  detail: string;
};

export const plans: Plan[] = [
  { id: '01', name: 'Vuelo Express', minutes: 5, price: 30000, sheet: 'Despegue Express', line: 'Tu primera escala puede empezar aquí.', detail: 'Vuelo del día · Aeronave Cessna' },
  { id: '02', name: 'Vuelo Prueba', minutes: 15, price: 45000, sheet: 'Vuelo de Prueba', line: 'Más tiempo para desconectarte de lo de siempre.', detail: 'Vuelo del día · Aeronave Cessna' },
  { id: '03', name: 'Piloto Pro', minutes: 30, price: 60000, sheet: 'Piloto Pro', line: 'Aquí empiezas a elegir tu propia ruta.', detail: 'Primera vez: 10 min de prueba en Cessna; después eliges aeronave y destino' },
  { id: '04', name: 'Piloto Master', minutes: 60, price: 90000, sheet: 'Piloto Master', line: 'Una hora para dejar todo lo demás en tierra.', detail: 'Primera vez: prueba inicial en Cessna; después eliges aeronave y destino' },
];

export const destinations = ['Brasil', 'Egipto', 'New York', 'China', 'Colombia', 'Aruba', 'México', 'USA', 'España'];

export const formatCOP = (n: number) => '$' + n.toLocaleString('es-CO');
