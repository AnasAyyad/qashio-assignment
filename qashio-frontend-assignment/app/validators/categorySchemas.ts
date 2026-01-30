import * as yup from 'yup';

export const categorySchema = yup.object({
  name: yup
    .string()
    .trim()
    .required('Category name is required')
    .max(80, 'Name must be 80 characters or less'),
  description: yup
    .string()
    .trim()
    .max(200, 'Description must be 200 characters or less')
    .optional(),
});
