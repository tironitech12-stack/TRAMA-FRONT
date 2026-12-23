import { setupServer } from "msw/node";
import { handlers } from "./handlers";

/** Usado nos testes (Vitest). */
export const server = setupServer(...handlers);
