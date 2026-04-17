import { z } from 'zod';

export const CreateListingSchema = z.object({
  title: z.string().min(10).max(255),
  description: z.string().min(50),
  price: z.number().positive(),
  location: z.string(),
  type: z.string().default('house'),
  contactWhatsApp: z.string().optional(),
});

export type CreateListingDto = z.infer<typeof CreateListingSchema>;