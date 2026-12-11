import "dotenv/config";
import { DEMO_SEED_OPTIONS } from "./demo-options";
import { runDummySeed } from "./seed-dummy";

/**
 * seed-demo.ts — siembra la demo pública a mano. El reset nocturno hace lo mismo
 * vía `/api/cron/reset-demo`; el dataset está en demo-options.ts.
 *
 * DESTRUCTIVO. Nunca apuntarlo a la DATABASE_URL de producción.
 */
runDummySeed(DEMO_SEED_OPTIONS);
