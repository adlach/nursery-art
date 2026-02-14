import { z } from "zod";

export const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        quantity: z.number().int().positive(),
      })
    )
    .min(1, "Cart cannot be empty"),
});

export const importQuerySchema = z.object({
  query: z.string().min(1).max(200),
  count: z.number().int().min(1).max(50).default(12),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ImportQueryInput = z.infer<typeof importQuerySchema>;
