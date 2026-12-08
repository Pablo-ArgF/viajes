import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(resolve(root, 'Roma.html'), 'utf8');

function extractObject(after) {
  const declaration = `const ${after}=`;
  const declarationIndex = source.indexOf(declaration);
  if (declarationIndex < 0) throw new Error(`No se encontró ${declaration}`);

  const start = declarationIndex + declaration.length;
  let depth = 0;
  let quote = null;
  let escaped = false;

  for (let index = start; index < source.length; index += 1) {
    const char = source[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === '{') depth += 1;
    if (char === '}') {
      depth -= 1;
      if (depth === 0) return JSON.parse(source.slice(start, index + 1));
    }
  }
  throw new Error(`No se pudo cerrar el objeto ${after}`);
}

const data = extractObject('DATA');
const stops = data.days.flatMap((day) => day.stops);
const requiredCode = [
  'L.map(',
  'server.arcgisonline.com',
  'routing.openstreetmap.de/routed-foot',
  "travelmode=walking",
  'localStorage',
  'filterPriority',
  'toggleChoice',
  'mobileDays',
  'mobileRouteNav',
  'walkTotal',
  'data-walk-leg',
  'result.distance',
  'safe-area-inset',
  '100dvh',
];

const failures = [];
if (data.days.length !== 5) failures.push(`Se esperaban 5 días y hay ${data.days.length}`);
if (stops.length < 70) failures.push(`Se esperaban al menos 70 paradas y hay ${stops.length}`);
if (!stops.every((stop) => stop.id && stop.name && Number.isFinite(stop.lat) && Number.isFinite(stop.lon))) failures.push('Hay paradas sin identificador, nombre o coordenadas válidas');
if (!['imprescindible', 'muy', 'opcional'].every((priority) => stops.some((stop) => stop.priority === priority))) failures.push('Falta alguno de los tres niveles de prioridad');
for (const pattern of requiredCode) if (!source.includes(pattern)) failures.push(`Falta el patrón funcional: ${pattern}`);

if (failures.length) {
  console.error('Validación de Roma no superada:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Roma validada: ${data.days.length} días, ${stops.length} paradas y ${Object.values(data.foods).flat().length} recomendaciones gastronómicas.`);
