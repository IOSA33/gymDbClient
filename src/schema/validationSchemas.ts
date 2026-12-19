import * as z from "zod";

export const IChangeValue = z.object({
    newValue: z
        .string()
        .regex(/^\d*\.?\d+$/, "Value must be a number.")
        .transform(Number)
        .refine(n => (n > 0), "Value must be greater than 0."),
});

export const IChangeValueString = z.object({
    newValue: z
        .string()
});

export const INewActivity = z.object({
    name: z.string().min(3, "Value must be greater than 3."),
    goal: z
        .string()
        .regex(/^\d*\.?\d+$/, "Value must be a number.")
        .transform(Number)
        .refine(n => (n > 0), "Value must be greater than 0."),
});
