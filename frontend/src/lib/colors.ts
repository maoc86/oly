// Paleta de colores compartida (admin y tienda).
export interface ColorOption {
  name: string;
  hex: string;
}

export const COLOR_PALETTE: ColorOption[] = [
  { name: "Negro", hex: "#1c1917" },
  { name: "Blanco", hex: "#ffffff" },
  { name: "Gris", hex: "#9ca3af" },
  { name: "Rojo", hex: "#dc2626" },
  { name: "Vino", hex: "#722f37" },
  { name: "Rosado", hex: "#f9a8d4" },
  { name: "Morado", hex: "#8b5cf6" },
  { name: "Azul", hex: "#2563eb" },
  { name: "Azul marino", hex: "#1e3a8a" },
  { name: "Celeste", hex: "#7dd3fc" },
  { name: "Verde", hex: "#16a34a" },
  { name: "Amarillo", hex: "#eab308" },
  { name: "Naranja", hex: "#f97316" },
  { name: "Marrón", hex: "#78350f" },
  { name: "Beige", hex: "#e7d8c9" },
  { name: "Camel", hex: "#c19a6b" },
  { name: "Dorado", hex: "#d4af37" },
  { name: "Plateado", hex: "#c0c0c0" },
];

const HEX_BY_NAME: Record<string, string> = Object.fromEntries(
  COLOR_PALETTE.map((c) => [c.name.toLowerCase(), c.hex])
);

/**
 * Devuelve el hex de un color por su nombre (insensible a mayúsculas), o null
 * si no está en la paleta (por ejemplo, colores personalizados).
 */
export function getColorHex(name: string | null | undefined): string | null {
  if (!name) return null;
  return HEX_BY_NAME[name.trim().toLowerCase()] ?? null;
}
