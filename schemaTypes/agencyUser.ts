import {defineField, defineType} from 'sanity'

/**
 * Application login account for the private dashboard. Passwords are stored
 * as salted scrypt hashes created by the server-only seed script; Sanity Studio
 * should never be used to edit password fields.
 */
export default defineType({
  name: 'agencyUser',
  title: 'Dashboard user',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: 'email',
      title: 'Email',
      type: 'string',
      validation: (Rule) =>
        Rule.required()
          .email()
          .max(200),
    }),
    defineField({
      name: 'passwordHash',
      title: 'Password hash',
      type: 'string',
      readOnly: true,
      hidden: true,
    }),
    defineField({
      name: 'role',
      title: 'Role',
      type: 'string',
      readOnly: true,
      initialValue: 'admin',
      options: {
        list: [
          {title: 'Administrator', value: 'admin'},
          {title: 'Member', value: 'member'},
        ],
      },
    }),
    defineField({
      name: 'active',
      title: 'Active',
      type: 'boolean',
      readOnly: true,
      initialValue: true,
    }),
    defineField({
      name: 'createdAt',
      title: 'Created at',
      type: 'datetime',
      readOnly: true,
    }),
    defineField({
      name: 'lastLoginAt',
      title: 'Last login',
      type: 'datetime',
      readOnly: true,
    }),
  ],
  preview: {
    select: {title: 'name', email: 'email', active: 'active'},
    prepare({title, email, active}) {
      return {
        title: title || email,
        subtitle: active === false ? `${email} · Disabled` : email,
      }
    },
  },
})
