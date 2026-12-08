import {defineField, defineType} from 'sanity'
import {CURRENCY_OPTIONS} from './agencyProject'

export const PAYMENT_METHOD_OPTIONS = [
  {title: 'Bank Transfer', value: 'bank-transfer'},
  {title: 'bKash', value: 'bkash'},
  {title: 'Nagad', value: 'nagad'},
  {title: 'Payoneer', value: 'payoneer'},
  {title: 'Wise', value: 'wise'},
  {title: 'PayPal', value: 'paypal'},
  {title: 'Cash', value: 'cash'},
  {title: 'Other', value: 'other'},
]

/** A confirmed income record is the single source of truth for revenue. */
export default defineType({
  name: 'income',
  title: 'Income',
  type: 'document',
  groups: [
    {name: 'record', title: 'Income record', default: true},
    {name: 'internal', title: 'Internal'},
  ],
  fields: [
    defineField({
      name: 'description',
      title: 'Income description',
      type: 'string',
      group: 'record',
      validation: (Rule) => Rule.required().max(240),
    }),
    defineField({
      name: 'project',
      title: 'Related project',
      type: 'reference',
      to: [{type: 'agencyProject'}],
      group: 'record',
      description:
        'Optional. When linked, this payment automatically counts towards the project received and outstanding balances.',
    }),
    defineField({
      name: 'clientName',
      title: 'Client name',
      type: 'string',
      group: 'record',
      validation: (Rule) => Rule.max(160),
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
      initialValue: 'USD',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'paymentDate',
      title: 'Payment date',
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
      name: 'status',
      title: 'Payment status',
      type: 'string',
      group: 'record',
      options: {
        list: [
          {title: 'Received (confirmed)', value: 'received'},
          {title: 'Pending (not counted)', value: 'pending'},
        ],
        layout: 'radio',
      },
      initialValue: 'received',
      validation: (Rule) => Rule.required(),
      description:
        'Only received payments count as revenue and reduce a project outstanding balance.',
    }),
    defineField({
      name: 'transactionReference',
      title: 'Transaction reference',
      type: 'string',
      group: 'record',
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: 'notes',
      title: 'Notes',
      type: 'text',
      rows: 3,
      group: 'record',
    }),
    defineField({
      name: 'source',
      title: 'Source',
      type: 'string',
      group: 'internal',
      readOnly: true,
      options: {
        list: [
          {title: 'Manual income', value: 'manual'},
          {title: 'Project payment', value: 'project-payment'},
        ],
      },
    }),
    defineField({
      name: 'idempotencyKey',
      title: 'Idempotency key',
      type: 'string',
      group: 'internal',
      readOnly: true,
      description: 'Prevents duplicate submission of the same payment.',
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
      title: 'Payment date (newest)',
      name: 'paymentDateDesc',
      by: [{field: 'paymentDate', direction: 'desc'}],
    },
    {
      title: 'Amount (high to low)',
      name: 'amountDesc',
      by: [{field: 'amount', direction: 'desc'}],
    },
  ],
  preview: {
    select: {
      title: 'description',
      client: 'clientName',
      amount: 'amount',
      currency: 'currency',
      date: 'paymentDate',
      status: 'status',
    },
    prepare({title, client, amount, currency, date, status}) {
      const value =
        typeof amount === 'number'
          ? `${currency === 'BDT' ? '৳' : '$'}${amount.toLocaleString('en-US')}`
          : ''
      return {
        title,
        subtitle: [client, value, date, status === 'pending' ? 'Pending' : null]
          .filter(Boolean)
          .join(' · '),
      }
    },
  },
})
