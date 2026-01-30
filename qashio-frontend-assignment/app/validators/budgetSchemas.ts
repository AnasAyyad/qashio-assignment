import * as yup from 'yup';

export const budgetSchema = yup.object({
  categoryId: yup.string().required('Category is required'),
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
  period: yup
    .string()
    .oneOf(['weekly', 'monthly', 'yearly', 'custom'])
    .required('Period is required'),
  startDate: yup.string().required('Start date is required'),
  endDate: yup.string().when('period', {
    is: 'custom',
    then: (schema) =>
      schema
        .required('End date is required')
        .test('is-after', 'End date must be after start date', function (value) {
          const { startDate } = this.parent as { startDate?: string };
          if (!value || !startDate) return true;
          return new Date(value) >= new Date(startDate);
        }),
    otherwise: (schema) => schema.notRequired(),
  }),
});
