/**
 * Cadastra 3 veículos de EXEMPLO (fictícios, sem foto) só para testar o layout.
 * Eles aparecem com o selo "Exemplo" e podem ser apagados no painel com um clique.
 * Uso: npm run seed:examples
 */
import { getDb, closeDb } from "../src/lib/db/client";
import { vehicles, type NewVehicle } from "../src/lib/db/schema";

const base = { isExample: true, createdBy: "exemplo", updatedBy: "exemplo", description: "Anúncio de EXEMPLO para teste do site. Não é um veículo real do estoque." } as const;
const list: NewVehicle[] = [
  { ...base, slug: "exemplo-hatch-1-0-2021", brand: "Exemplo", model: "Hatch", version: "1.0 Flex", yearManufacture: 2020, yearModel: 2021, price: 59900, km: 48000, transmission: "Manual", fuel: "Flex", color: "Branco", doors: 4, options: ["Ar-condicionado", "Direção elétrica", "Vidros elétricos"], featured: true },
  { ...base, slug: "exemplo-sedan-1-6-2022", brand: "Exemplo", model: "Sedã", version: "1.6 Automático", yearManufacture: 2022, yearModel: 2022, price: 84900, km: 31000, transmission: "Automático", fuel: "Flex", color: "Prata", doors: 4, options: ["Central multimídia", "Câmera de ré", "Sensor de estacionamento"], featured: true },
  { ...base, slug: "exemplo-suv-1-3-turbo-2023", brand: "Exemplo", model: "SUV", version: "1.3 Turbo", yearManufacture: 2023, yearModel: 2024, price: 129900, km: 15000, transmission: "Automático", fuel: "Flex", color: "Cinza", doors: 4, options: ["Teto solar", "Bancos de couro", "Piloto automático"], featured: true },
];

async function main() {
  const db = getDb();
  for (const v of list) await db.insert(vehicles).values(v).onConflictDoNothing();
  console.log(`✔ ${list.length} veículos de exemplo cadastrados (marcados como EXEMPLO).`);
  await closeDb();
}

main();
