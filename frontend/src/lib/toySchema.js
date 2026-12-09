import { z } from "zod";

const toySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Toy name must be at least 2 characters.")
    .max(60, "Toy name must be 60 characters or fewer."),
  emoji: z
    .string()
    .trim()
    .min(1, "Enter an emoji for this toy.")
    .max(8, "Emoji must be 8 characters or fewer."),
  price: z.coerce
    .number({ invalid_type_error: "Price must be a number." })
    .min(0, "Price cannot be negative.")
    .max(100000, "Price is too high."),
  category: z
    .string()
    .trim()
    .min(2, "Category is required.")
    .max(40, "Category must be 40 characters or fewer."),
  stock: z.coerce
    .number({ invalid_type_error: "Stock must be a number." })
    .int("Stock must be a whole number.")
    .min(0, "Stock cannot be negative.")
    .max(10000, "Stock is too high."),
  description: z
    .string()
    .trim()
    .max(300, "Description must be 300 characters or fewer.")
    .optional()
});

export default toySchema;
