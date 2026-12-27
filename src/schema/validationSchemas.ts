import * as z from "zod";

export const IChangeValue = z.object({
    newValue: z
        .string()
        .regex(/^\d*\.?\d+$/, "Value must be a number.")
        .transform(Number)
        .refine(n => (n > 0) && (n <= 9999), "Value must be greater than 0 and less 9999"),
});

export const IChangeValueString = z.object({
    newValue: z
        .string().max(50, "Max length 50 characters"),
});

export const INewActivity = z.object({
    name: z.string().min(3, "Value must be greater than 3.").max(50, "Max length 50 characters"),
    goal: z
        .string()
        .regex(/^\d*\.?\d+$/, "Value must be a number.")
        .transform(Number)
        .refine(n => (n > 0) && (n <= 9999), "Value must be greater than 0 and less 9999"),
});
