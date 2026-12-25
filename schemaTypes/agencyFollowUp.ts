import {defineField, defineType} from 'sanity'

export const FOLLOW_UP_TYPE_OPTIONS = [
  {title: 'Call', value: 'call'},
  {title: 'Email', value: 'email'},
  {title: 'WhatsApp', value: 'whatsapp'},
  {title: 'Meeting', value: 'meeting'},
  {title: 'Other', value: 'other'},
]

export const FOLLOW_UP_OUTCOME_OPTIONS = [
  {title: 'Interested', value: 'interested'},
  {title: 'Waiting for response', value: 'waiting-for-response'},
  {title: 'Meeting scheduled', value: 'meeting-scheduled'},
  {title: 'Proposal sent', value: 'proposal-sent'},
  {title: 'Negotiation', value: 'negotiation'},
  {title: 'Not interested', value: 'not-interested'},
  {title: 'No response', value: 'no-response'},
  {title: 'Follow-up required', value: 'follow-up-required'},
]

/**
 * Immutable history entry for a client follow-up. Records are separate
 * documents referenced by client so new follow-ups never overwrite history.
 */
export default defineType({
  name: 'agencyFollowUp',
  title: 'Client follow-up',
  type: 'document',
  groups: [
    {name: 'followUp', title: 'Follow-up', default: true},
    {name: 'internal', title: 'Internal'},
  ],
  fields: [
    defineField({
      name: 'client',
      title: 'Client',
      type: 'reference',
      to: [{type: 'agencyClient'}],
      group: 'followUp',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'followUpDate',
      title: 'Follow-up date',
      type: 'date',
      group: 'followUp',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'followUpTime',
      title: 'Follow-up time',
      type: 'string',
      group: 'followUp',
      description: 'Optional 24-hour time, for example 14:30.',
      validation: (Rule) =>
        Rule.custom((value) =>
          value === undefined || /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
            ? true
            : 'Use 24-hour time in HH:mm format.',
        ),
    }),
    defineField({
      name: 'contactPerson',
      title: 'Contact person',
      type: 'string',
      group: 'followUp',
      description:
        'Optional snapshot of the client contact person who was contacted.',
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: 'contactKey',
      title: 'Contact key',
      type: 'string',
      group: 'internal',
      readOnly: true,
      description: 'Internal key of the selected contact person in the client contacts list.',
    }),
    defineField({
      name: 'type',
      title: 'Follow-up type',
      type: 'string',
      group: 'followUp',
      options: {list: FOLLOW_UP_TYPE_OPTIONS},
      initialValue: 'call',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'discussionNotes',
      title: 'Discussion notes / summary',
      type: 'text',
      rows: 5,
      group: 'followUp',
      validation: (Rule) => Rule.max(8000),
    }),
    defineField({
      name: 'outcome',
      title: 'Outcome',
      type: 'string',
      group: 'followUp',
      options: {list: FOLLOW_UP_OUTCOME_OPTIONS},
      initialValue: 'follow-up-required',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'nextFollowUpDate',
      title: 'Next follow-up date',
      type: 'date',
      group: 'followUp',
      description:
        'Optional. When saved from the dashboard, a pending follow-up is scheduled for this date if one does not already exist.',
    }),
    defineField({
      name: 'completed',
      title: 'Completed',
      type: 'boolean',
      group: 'followUp',
      initialValue: false,
    }),
    defineField({
      name: 'completedAt',
      title: 'Completed at',
      type: 'datetime',
      group: 'internal',
      readOnly: true,
    }),
    defineField({
      name: 'createdBy',
      title: 'Created by',
      type: 'string',
      group: 'internal',
      readOnly: true,
    }),
    defineField({
      name: 'createdByUserId',
      title: 'Created by user ID',
      type: 'string',
      group: 'internal',
      readOnly: true,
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
      title: 'Follow-up date (newest)',
      name: 'dateDesc',
      by: [{field: 'followUpDate', direction: 'desc'}],
    },
    {
      title: 'Follow-up date (oldest)',
      name: 'dateAsc',
      by: [{field: 'followUpDate', direction: 'asc'}],
    },
  ],
  preview: {
    select: {
      client: 'client.name',
      type: 'type',
      date: 'followUpDate',
      outcome: 'outcome',
      contactPerson: 'contactPerson',
      completed: 'completed',
    },
    prepare({client, type, date, outcome, contactPerson, completed}) {
      return {
        title: `${client || 'Client'} · ${type || 'Follow-up'}`,
        subtitle: [
          date,
          contactPerson ? `Contact: ${contactPerson}` : null,
          outcome,
          completed ? 'Completed' : 'Pending',
        ]
          .filter(Boolean)
          .join(' · '),
      }
    },
  },
})
