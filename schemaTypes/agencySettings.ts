import {defineField, defineType} from 'sanity'
import {CURRENCY_OPTIONS} from './agencyProject'

/** Singleton settings for the private agency dashboard. */
export default defineType({
  name: 'agencySettings',
  title: 'Dashboard settings',
  type: 'document',
  fields: [
    defineField({
      name: 'agencyName',
      title: 'Agency name',
      type: 'string',
      initialValue: 'Qodeax',
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: 'agencyEmail',
      title: 'Agency email',
      type: 'string',
      validation: (Rule) => Rule.required().email(),
    }),
    defineField({
      name: 'agencyPhone',
      title: 'Agency phone',
      type: 'string',
      validation: (Rule) => Rule.max(60),
    }),
    defineField({
      name: 'agencyWebsite',
      title: 'Agency website',
      type: 'string',
      validation: (Rule) => Rule.max(200),
    }),
    defineField({
      name: 'logo',
      title: 'Agency logo',
      type: 'image',
      description:
        'Optional logo used on printed invoices. Leave empty to use the Qodeax logo.',
      options: {hotspot: false},
    }),
    defineField({
      name: 'businessAddress',
      title: 'Business address',
      type: 'text',
      rows: 4,
      description:
        'Optional multi-line address shown on invoices and in agency settings.',
      validation: (Rule) => Rule.max(1000),
    }),
    defineField({
      name: 'country',
      title: 'Country',
      type: 'string',
      validation: (Rule) => Rule.max(100),
    }),
    defineField({
      name: 'defaultCurrency',
      title: 'Default currency',
      type: 'string',
      options: {list: CURRENCY_OPTIONS, layout: 'radio'},
      initialValue: 'USD',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'enabledCurrencies',
      title: 'Available currencies',
      type: 'array',
      of: [{type: 'string'}],
      options: {
        list: [
          {title: 'US Dollar (USD)', value: 'USD'},
          {title: 'Bangladeshi Taka (BDT)', value: 'BDT'},
        ],
      },
      initialValue: ['USD', 'BDT'],
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: 'usdToBdtRate',
      title: 'Optional USD → BDT exchange rate',
      type: 'number',
      description:
        'Leave empty to keep USD and BDT totals separate. When set, the dashboard may show an additional converted total. It never replaces the per-currency totals.',
      validation: (Rule) => Rule.positive().precision(4),
    }),
    defineField({
      name: 'paymentInstructions',
      title: 'Invoice payment instructions',
      type: 'text',
      rows: 5,
      description:
        'Shown on printed invoices. Add bank details, bKash/Nagad numbers, or other payment instructions. Do not include passwords or sensitive credentials.',
      validation: (Rule) => Rule.max(2000),
    }),
    defineField({
      name: 'invoiceNotes',
      title: 'Invoice footer note',
      type: 'text',
      rows: 3,
      description:
        'Optional message printed at the bottom of invoices, for example payment terms or a thank-you note.',
      validation: (Rule) => Rule.max(1000),
    }),
    defineField({
      name: 'updatedAt',
      title: 'Updated at',
      type: 'datetime',
      readOnly: true,
    }),
  ],
  preview: {
    select: {title: 'agencyName'},
    prepare({title}) {
      return {title: `${title || 'Qodeax'} dashboard settings`}
    },
  },
})
