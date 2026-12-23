// Periodic table data used on the landing page and the dashboard "Element of the day".
// Atomic masses are standard values; masses in [brackets] are the mass number of the
// longest-lived isotope (these elements have no standard atomic weight).

export type Category =
  | 'alkali' | 'alkaline' | 'transition' | 'post' | 'metalloid'
  | 'nonmetal' | 'noble' | 'lanthanide' | 'actinide' | 'unknown';

export type Element = { z: number; symbol: string; name: string; mass: string; category: Category };

export const CATEGORY_INFO: Record<Category, { label: string; base: string; dark: string }> = {
  alkali:     { label: 'Alkali metal',          base: '#C9788A', dark: '#A34C61' },
  alkaline:   { label: 'Alkaline earth metal',  base: '#C49A59', dark: '#8A6A33' },
  transition: { label: 'Transition metal',      base: '#3F7FD8', dark: '#2458A8' },
  post:       { label: 'Post-transition metal', base: '#52796F', dark: '#3E6159' },
  metalloid:  { label: 'Metalloid',             base: '#7D8F69', dark: '#566847' },
  nonmetal:   { label: 'Reactive nonmetal',     base: '#2F8F6A', dark: '#1F6B4E' },
  noble:      { label: 'Noble gas',             base: '#8F7AA8', dark: '#6A5584' },
  lanthanide: { label: 'Lanthanide',            base: '#B98A6B', dark: '#8A5F43' },
  actinide:   { label: 'Actinide',              base: '#A67C8E', dark: '#7C5568' },
  unknown:    { label: 'Superheavy, properties not well known', base: '#8A949C', dark: '#5E6A73' },
};

const RAW: [number, string, string, string, Category][] = [
  [1, 'H', 'Hydrogen', '1.008', 'nonmetal'],
  [2, 'He', 'Helium', '4.003', 'noble'],
  [3, 'Li', 'Lithium', '6.94', 'alkali'],
  [4, 'Be', 'Beryllium', '9.012', 'alkaline'],
  [5, 'B', 'Boron', '10.810', 'metalloid'],
  [6, 'C', 'Carbon', '12.011', 'nonmetal'],
  [7, 'N', 'Nitrogen', '14.007', 'nonmetal'],
  [8, 'O', 'Oxygen', '15.999', 'nonmetal'],
  [9, 'F', 'Fluorine', '18.998', 'nonmetal'],
  [10, 'Ne', 'Neon', '20.180', 'noble'],
  [11, 'Na', 'Sodium', '22.990', 'alkali'],
  [12, 'Mg', 'Magnesium', '24.305', 'alkaline'],
  [13, 'Al', 'Aluminium', '26.982', 'post'],
  [14, 'Si', 'Silicon', '28.085', 'metalloid'],
  [15, 'P', 'Phosphorus', '30.974', 'nonmetal'],
  [16, 'S', 'Sulfur', '32.060', 'nonmetal'],
  [17, 'Cl', 'Chlorine', '35.450', 'nonmetal'],
  [18, 'Ar', 'Argon', '39.950', 'noble'],
  [19, 'K', 'Potassium', '39.098', 'alkali'],
  [20, 'Ca', 'Calcium', '40.078', 'alkaline'],
  [21, 'Sc', 'Scandium', '44.956', 'transition'],
  [22, 'Ti', 'Titanium', '47.867', 'transition'],
  [23, 'V', 'Vanadium', '50.941', 'transition'],
  [24, 'Cr', 'Chromium', '51.996', 'transition'],
  [25, 'Mn', 'Manganese', '54.938', 'transition'],
  [26, 'Fe', 'Iron', '55.845', 'transition'],
  [27, 'Co', 'Cobalt', '58.933', 'transition'],
  [28, 'Ni', 'Nickel', '58.693', 'transition'],
  [29, 'Cu', 'Copper', '63.546', 'transition'],
  [30, 'Zn', 'Zinc', '65.380', 'transition'],
  [31, 'Ga', 'Gallium', '69.723', 'post'],
  [32, 'Ge', 'Germanium', '72.630', 'metalloid'],
  [33, 'As', 'Arsenic', '74.922', 'metalloid'],
  [34, 'Se', 'Selenium', '78.971', 'nonmetal'],
  [35, 'Br', 'Bromine', '79.904', 'nonmetal'],
  [36, 'Kr', 'Krypton', '83.798', 'noble'],
  [37, 'Rb', 'Rubidium', '85.468', 'alkali'],
  [38, 'Sr', 'Strontium', '87.620', 'alkaline'],
  [39, 'Y', 'Yttrium', '88.906', 'transition'],
  [40, 'Zr', 'Zirconium', '91.224', 'transition'],
  [41, 'Nb', 'Niobium', '92.906', 'transition'],
  [42, 'Mo', 'Molybdenum', '95.950', 'transition'],
  [43, 'Tc', 'Technetium', '[98]', 'transition'],
  [44, 'Ru', 'Ruthenium', '101.07', 'transition'],
  [45, 'Rh', 'Rhodium', '102.91', 'transition'],
  [46, 'Pd', 'Palladium', '106.42', 'transition'],
  [47, 'Ag', 'Silver', '107.87', 'transition'],
  [48, 'Cd', 'Cadmium', '112.41', 'transition'],
  [49, 'In', 'Indium', '114.82', 'post'],
  [50, 'Sn', 'Tin', '118.71', 'post'],
  [51, 'Sb', 'Antimony', '121.76', 'metalloid'],
  [52, 'Te', 'Tellurium', '127.60', 'metalloid'],
  [53, 'I', 'Iodine', '126.90', 'nonmetal'],
  [54, 'Xe', 'Xenon', '131.29', 'noble'],
  [55, 'Cs', 'Caesium', '132.91', 'alkali'],
  [56, 'Ba', 'Barium', '137.33', 'alkaline'],
  [57, 'La', 'Lanthanum', '138.91', 'lanthanide'],
  [58, 'Ce', 'Cerium', '140.12', 'lanthanide'],
  [59, 'Pr', 'Praseodymium', '140.91', 'lanthanide'],
  [60, 'Nd', 'Neodymium', '144.24', 'lanthanide'],
  [61, 'Pm', 'Promethium', '[145]', 'lanthanide'],
  [62, 'Sm', 'Samarium', '150.36', 'lanthanide'],
  [63, 'Eu', 'Europium', '151.96', 'lanthanide'],
  [64, 'Gd', 'Gadolinium', '157.25', 'lanthanide'],
  [65, 'Tb', 'Terbium', '158.93', 'lanthanide'],
  [66, 'Dy', 'Dysprosium', '162.50', 'lanthanide'],
  [67, 'Ho', 'Holmium', '164.93', 'lanthanide'],
  [68, 'Er', 'Erbium', '167.26', 'lanthanide'],
  [69, 'Tm', 'Thulium', '168.93', 'lanthanide'],
  [70, 'Yb', 'Ytterbium', '173.04', 'lanthanide'],
  [71, 'Lu', 'Lutetium', '174.97', 'lanthanide'],
  [72, 'Hf', 'Hafnium', '178.49', 'transition'],
  [73, 'Ta', 'Tantalum', '180.95', 'transition'],
  [74, 'W', 'Tungsten', '183.84', 'transition'],
  [75, 'Re', 'Rhenium', '186.21', 'transition'],
  [76, 'Os', 'Osmium', '190.23', 'transition'],
  [77, 'Ir', 'Iridium', '192.22', 'transition'],
  [78, 'Pt', 'Platinum', '195.08', 'transition'],
  [79, 'Au', 'Gold', '196.97', 'transition'],
  [80, 'Hg', 'Mercury', '200.59', 'transition'],
  [81, 'Tl', 'Thallium', '204.38', 'post'],
  [82, 'Pb', 'Lead', '207.20', 'post'],
  [83, 'Bi', 'Bismuth', '208.98', 'post'],
  [84, 'Po', 'Polonium', '[209]', 'post'],
  [85, 'At', 'Astatine', '[210]', 'nonmetal'],
  [86, 'Rn', 'Radon', '[222]', 'noble'],
  [87, 'Fr', 'Francium', '[223]', 'alkali'],
  [88, 'Ra', 'Radium', '[226]', 'alkaline'],
  [89, 'Ac', 'Actinium', '[227]', 'actinide'],
  [90, 'Th', 'Thorium', '232.04', 'actinide'],
  [91, 'Pa', 'Protactinium', '231.04', 'actinide'],
  [92, 'U', 'Uranium', '238.03', 'actinide'],
  [93, 'Np', 'Neptunium', '[237]', 'actinide'],
  [94, 'Pu', 'Plutonium', '[244]', 'actinide'],
  [95, 'Am', 'Americium', '[243]', 'actinide'],
  [96, 'Cm', 'Curium', '[247]', 'actinide'],
  [97, 'Bk', 'Berkelium', '[247]', 'actinide'],
  [98, 'Cf', 'Californium', '[251]', 'actinide'],
  [99, 'Es', 'Einsteinium', '[252]', 'actinide'],
  [100, 'Fm', 'Fermium', '[257]', 'actinide'],
  [101, 'Md', 'Mendelevium', '[258]', 'actinide'],
  [102, 'No', 'Nobelium', '[259]', 'actinide'],
  [103, 'Lr', 'Lawrencium', '[266]', 'actinide'],
  [104, 'Rf', 'Rutherfordium', '[267]', 'transition'],
  [105, 'Db', 'Dubnium', '[268]', 'transition'],
  [106, 'Sg', 'Seaborgium', '[269]', 'transition'],
  [107, 'Bh', 'Bohrium', '[270]', 'transition'],
  [108, 'Hs', 'Hassium', '[277]', 'transition'],
  [109, 'Mt', 'Meitnerium', '[278]', 'unknown'],
  [110, 'Ds', 'Darmstadtium', '[281]', 'unknown'],
  [111, 'Rg', 'Roentgenium', '[282]', 'unknown'],
  [112, 'Cn', 'Copernicium', '[285]', 'unknown'],
  [113, 'Nh', 'Nihonium', '[286]', 'unknown'],
  [114, 'Fl', 'Flerovium', '[289]', 'unknown'],
  [115, 'Mc', 'Moscovium', '[290]', 'unknown'],
  [116, 'Lv', 'Livermorium', '[293]', 'unknown'],
  [117, 'Ts', 'Tennessine', '[294]', 'unknown'],
  [118, 'Og', 'Oganesson', '[294]', 'noble'],
];

export const ELEMENTS: Element[] = RAW.map(([z, symbol, name, mass, category]) => ({ z, symbol, name, mass, category }));

/** Grid position in the standard layout. `f: true` means the lanthanide/actinide rows below the main table. */
export function position(z: number): { row: number; col: number; f?: boolean } {
  if (z === 1) return { row: 1, col: 1 };
  if (z === 2) return { row: 1, col: 18 };
  if (z <= 4) return { row: 2, col: z - 2 };
  if (z <= 10) return { row: 2, col: z + 8 };
  if (z <= 12) return { row: 3, col: z - 10 };
  if (z <= 18) return { row: 3, col: z };
  if (z <= 36) return { row: 4, col: z - 18 };
  if (z <= 54) return { row: 5, col: z - 36 };
  if (z <= 56) return { row: 6, col: z - 54 };
  if (z <= 71) return { row: 1, col: z - 54, f: true };   // La to Lu -> columns 3..17
  if (z <= 86) return { row: 6, col: z - 68 };            // Hf to Rn -> columns 4..18
  if (z <= 88) return { row: 7, col: z - 86 };
  if (z <= 103) return { row: 2, col: z - 86, f: true };  // Ac to Lr -> columns 3..17
  return { row: 7, col: z - 100 };                        // Rf to Og -> columns 4..18
}
