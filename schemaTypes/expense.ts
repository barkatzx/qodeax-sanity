import {defineField, defineType} from 'sanity'
import {CURRENCY_OPTIONS} from './agencyProject'
import {PAYMENT_METHOD_OPTIONS} from './income'

export const EXPENSE_CATEGORY_OPTIONS = [
  {title: 'Hosting and Servers', value: 'hosting-servers'},
  {title: 'Software Subscriptions', value: 'software-subscriptions'},
  {title: 'Domain and Email', value: 'domain-email'},
  {title: 'Marketing', value: 'marketing'},
  {title: 'Freelancer Payments', value: 'freelancer-payments'},
  {title: 'Business Operations', value: 'business-operations'},
  {title: 'Hardware', value: 'hardware'},
  {title: 'Other', value: 'other'},
]

export default defineType({
  name: 'expense',
  title: 'Expense',
  type: 'document',
  groups: [
    {name: 'record', title: 'Expense record', default: true},
    {name: 'internal', title: 'Internal'},
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Expense title',
      type: 'string',
      group: 'record',
      validation: (Rule) => Rule.required().max(240),
    }),
    defineField({
      name: 'category',
      title: 'Expense category',
      type: 'string',
      group: 'record',
      options: {list: EXPENSE_CATEGORY_OPTIONS},
      initialValue: 'business-operations',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
      group: 'record',
      validation: (Rule) => Rule.max(2000),
    }),
    defineField({
      name: 'amount',
      title: 'Amount',
      type: 'number',
      group: 'record',
      validation: (Rule) => Rule.required().positive().precision(2),
    }),
    defineField({
      name: 'currency',
      title: 'Currency',
      type: 'string',
      group: 'record',
      options: {list: CURRENCY_OPTIONS, layout: 'radio'},
      initialValue: 'BDT',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'expenseDate',
      title: 'Expense date',
      type: 'date',
      group: 'record',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'paymentMethod',
      title: 'Payment method',
      type: 'string',
      group: 'record',
      options: {list: PAYMENT_METHOD_OPTIONS},
      initialValue: 'bank-transfer',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'vendor',
      title: 'Vendor or recipient',
      type: 'string',
      group: 'record',
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: 'receiptReference',
      title: 'Receipt reference or attachment',
      type: 'string',
      group: 'record',
      description: 'A receipt number, invoice reference, or link. Attachments are not uploaded yet.',
      validation: (Rule) => Rule.max(500),
    }),
    defineField({
      name: 'notes',
      title: 'Notes',
      type: 'text',
      rows: 3,
      group: 'record',
    }),
    defineField({
      name: 'createdAt',
      title: 'Created at',
      type: 'datetime',
      group: 'internal',
      readOnly: true,
    }),
    defineField({
      name: 'updatedAt',
      title: 'Last updated',
      type: 'datetime',
      group: 'internal',
      readOnly: true,
    }),
  ],
  orderings: [
    {
      title: 'Expense date (newest)',
      name: 'expenseDateDesc',
      by: [{field: 'expenseDate', direction: 'desc'}],
    },
    {
      title: 'Amount (high to low)',
      name: 'amountDesc',
      by: [{field: 'amount', direction: 'desc'}],
    },
  ],
  preview: {
    select: {
      title: 'title',
      category: 'category',
      amount: 'amount',
      currency: 'currency',
      date: 'expenseDate',
    },
    prepare({title, category, amount, currency, date}) {
      const value =
        typeof amount === 'number'
          ? `${currency === 'BDT' ? '৳' : '$'}${amount.toLocaleString('en-US')}`
          : ''
      return {
        title,
        subtitle: [category, value, date].filter(Boolean).join(' · '),
      }
    },
  },
})
