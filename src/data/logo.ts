// Fly Fly mark, rebuilt as clean geometry on the official 108x84 grid
// (source: flyflycolombia.com/wp-content/uploads/2026/06/logo.png). Bars 7.5 units thick.
// Brand gradient (pink → lilac → blue) on light backgrounds; solid white on colour/dark.
export const LOGO_VIEWBOX = '0 0 108.5 84';
export const LOGO_D = 'M1 0h7.5v38h-7.5ZM1 0h38v7.5h-38ZM8 14.5h31v7.5h-31ZM50.5 0h7.5v38h-7.5ZM20 30.5h38v7.5h-38ZM50.5 45.5h7.5v38.5h-7.5ZM50.5 76.5h38v7.5h-38ZM100.5 45.5h7.5v38.5h-7.5ZM69 45.5h39v7.5h-39ZM69 60.5h31.5v7.5h-31.5ZM86 15.25h21.75v7.5h-21.75ZM0.75 61.25h21.75v7.5h-21.75ZM69.5 0 L71.3 0 L92 17.3 L92 20.7 L71.3 38 L69.5 38 L69.5 29.4 L82 19 L69.5 8.6ZM39 54.6 L26.5 65 L39 75.4 L39 84 L37.2 84 L16.5 66.7 L16.5 63.3 L37.2 46 L39 46Z';
// The outline of each letter (union of its bars), in reading order: F L Y, then the rotated row Y L F.
// Used to trace the mark letter by letter.
export const LOGO_LETTERS = [
  'M1 0L39 0L39 7.5L8.5 7.5L8.5 14.5L39 14.5L39 22L8.5 22L8.5 38L1 38Z',
  'M20 30.5L50.5 30.5L50.5 0L58 0L58 38L20 38Z',
  'M69.5 0L71.3 0L89.55 15.25L107.75 15.25L107.75 22.75L89.55 22.75L71.3 38L69.5 38L69.5 29.4L82 19L69.5 8.6Z',
  'M0.75 61.25L18.95 61.25L37.2 46L39 46L39 54.6L26.5 65L39 75.4L39 84L37.2 84L18.95 68.75L0.75 68.75Z',
  'M50.5 45.5L58 45.5L58 76.5L88.5 76.5L88.5 84L50.5 84Z',
  'M69 45.5L108 45.5L108 84L100.5 84L100.5 68L69 68L69 60.5L100.5 60.5L100.5 53L69 53Z',
];
// The mark as a CSS mask: lets the holographic colours move as a composited layer under it
// (animating SVG gradient stops repaints every frame).
export const LOGO_MASK = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${LOGO_VIEWBOX}'><path d='${LOGO_D}'/></svg>`)}")`;
export const LOGO_STOPS = [['0', '#c75bc4'], ['.45', '#9a86e6'], ['.78', '#4aa9f0'], ['1', '#3b73dc']] as const;
