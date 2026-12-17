export const TRANSMISSIONS = ["Manual", "Automático", "CVT", "Automatizado"] as const;
export const FUELS = ["Flex", "Gasolina", "Etanol", "Diesel", "Híbrido", "Elétrico", "GNV"] as const;
export const STATUS_LABEL = {
  disponivel: "Disponível",
  reservado: "Reservado",
  vendido: "Vendido",
} as const;
export type VehicleStatus = keyof typeof STATUS_LABEL;

/** Taxa usada no simulador quando a loja não cadastrou uma. É apenas ilustrativa. */
export const DEFAULT_ILLUSTRATIVE_RATE = 1.99;
