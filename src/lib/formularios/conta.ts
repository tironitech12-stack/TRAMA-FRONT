import { z } from "zod";

/**
 * Validação dos formulários de conta (mensagens que nunca culpam o usuário).
 * Regras de negócio como idade mínima NÃO ficam aqui: vêm de GET /config.
 */

const email = z.string().trim().min(1, "Informe seu e-mail.").email("Confira o e-mail: falta algo como nome@email.com.");

export const senhaForte = z
  .string()
  .min(8, "Use pelo menos 8 caracteres.")
  .regex(/\d/, "Inclua pelo menos 1 número.");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Informe sua senha."),
});

export const esqueciSchema = z.object({ email });

export const redefinirSchema = z
  .object({ newPassword: senhaForte, confirmacao: z.string().min(1, "Repita a nova senha.") })
  .refine((d) => d.newPassword === d.confirmacao, { path: ["confirmacao"], message: "As senhas não são iguais." });

/** Converte "dd/mm/aaaa" em "aaaa-mm-dd", ou null se a data não existir. */
export function dataBrParaIso(valor: string): string | null {
  const m = valor.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const [, d, mes, a] = m;
  const data = new Date(Date.UTC(+a, +mes - 1, +d));
  if (data.getUTCFullYear() !== +a || data.getUTCMonth() !== +mes - 1 || data.getUTCDate() !== +d) return null;
  return `${a}-${mes}-${d}`;
}

/** Idade completa em anos numa data de referência. */
export function idadeEm(isoNascimento: string, hoje = new Date()): number {
  const [a, m, d] = isoNascimento.split("-").map(Number);
  let idade = hoje.getFullYear() - a;
  if (hoje.getMonth() + 1 < m || (hoje.getMonth() + 1 === m && hoje.getDate() < d)) idade--;
  return idade;
}

export const cadastroSchema = z.object({
  displayName: z.string().trim().min(2, "Informe seu nome.").max(60, "Use até 60 caracteres."),
  email,
  password: senhaForte,
  birthDate: z
    .string()
    .min(1, "Informe sua data de nascimento.")
    .refine((v) => dataBrParaIso(v) !== null, "Use o formato dd/mm/aaaa.")
    .refine((v) => {
      const iso = dataBrParaIso(v);
      return !iso || (idadeEm(iso) >= 0 && idadeEm(iso) < 120);
    }, "Confira o ano de nascimento."),
  acceptTerms: z.boolean().refine((v) => v, "Para criar a conta, aceite os Termos e a Política de privacidade."),
  marketingEmail: z.boolean(),
  personalization: z.boolean(),
});
export type CadastroForm = z.infer<typeof cadastroSchema>;

/** Força da senha em 0–3 para o indicador visual. */
export function forcaSenha(s: string): 0 | 1 | 2 | 3 {
  if (!s) return 0;
  let pts = 0;
  if (s.length >= 8) pts++;
  if (/\d/.test(s) && /[a-zA-Z]/.test(s)) pts++;
  if (s.length >= 12 || /[^a-zA-Z0-9]/.test(s)) pts++;
  return Math.max(1, pts) as 1 | 2 | 3;
}

/** "mariana@email.com" → "m*****a@email.com" */
export function mascaraEmail(e: string) {
  const [u, dominio] = e.split("@");
  if (!dominio || u.length < 2) return e;
  return `${u[0]}${"*".repeat(Math.max(3, u.length - 2))}${u.at(-1)}@${dominio}`;
}
