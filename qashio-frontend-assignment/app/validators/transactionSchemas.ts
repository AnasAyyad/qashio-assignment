import * as yup from 'yup';

export const transactionSchema = yup.object({
  date: yup.string().required('Date is required'),
  amount: yup
    .string()
    .required('Amount is required')
    .test('is-positive', 'Amount must be greater than 0', (value) => {
      if (!value) return false;
      return Number(value) > 0;
    }),
  currency: yup
    .string()
    .required('Currency is required')
    .matches(/^[A-Z]{3}$/, 'Currency must be a 3-letter code'),
  type: yup.string().oneOf(['income', 'expense']).required('Type is required'),
  status: yup
    .string()
    .oneOf(['Completed', 'Pending', 'Failed'])
    .optional(),
  categoryId: yup.string().required('Category is required'),
  reference: yup.string().max(32).optional(),
  counterparty: yup.string().max(120).optional(),
  narration: yup.string().max(255).optional(),
});
