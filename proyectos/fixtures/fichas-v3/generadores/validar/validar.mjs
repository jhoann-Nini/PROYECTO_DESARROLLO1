// Valida fichas V3 con el validador del frontend (src/types/fichaTecnicaV3.ts).
// Se empaqueta con el esbuild del frontend; ver README.md.
import fs from "node:fs";
import { validarDatosFichaTecnicaV3 as v } from "../../../../frontend/src/types/fichaTecnicaV3.ts";
for (const f of process.argv.slice(2)) {
  const r = v(JSON.parse(fs.readFileSync(f, "utf8")));
  console.log(f.split("/").pop(), r.valido, r.valido ? "" : JSON.stringify(r.errores));
}
