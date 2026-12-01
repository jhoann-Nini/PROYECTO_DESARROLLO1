/** La base de la pila completa: la usa el backend y también `sql()` de la preparación, para que vean lo mismo. */
export function urlPostgresE2E(): string {
  return process.env.E2E_PG_URL ?? "jdbc:postgresql://127.0.0.1:55433/postgres";
}
