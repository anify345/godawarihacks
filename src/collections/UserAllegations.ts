import type { Access, CollectionConfig, FieldAccess } from 'payload'
import { crimeCategories } from '../lib/cybercrime-fields'

export const staffOnly: Access = ({ req }) => req.user?.collection === 'admins'
// Accept anonymous writes only through the validating intake action.
export const intakePermission = Symbol.for('lekha.private-allegation-intake')
const staffField: FieldAccess = ({ req }) => req.user?.collection === 'admins'
const setInitialReviewState: FieldAccess = (args) => staffField(args) || args.req.context?.intakePermission === intakePermission

export const UserAllegations: CollectionConfig = {
  slug: 'user-allegations',
  labels: { singular: 'User allegation', plural: 'User allegations' },
  admin: { group: 'Cybercrime directory', useAsTitle: 'title', defaultColumns: ['title', 'category', 'reviewState', 'createdAt'] },
  access: {
    create: (args) => staffOnly(args) === true || args.req.context?.intakePermission === intakePermission,
    read: staffOnly,
    update: staffOnly,
    delete: staffOnly,
  },
  fields: [
    { name: 'title', type: 'text', required: true, minLength: 5, maxLength: 120 },
    { name: 'category', type: 'select', required: true, options: [...crimeCategories] },
    { name: 'description', type: 'textarea', required: true, minLength: 20, maxLength: 2000, admin: { description: 'Unverified submission. Do not copy private or identifying information into the public directory.' } },
    {
      name: 'reviewState', type: 'select', required: true, defaultValue: 'pending',
      options: [{ value: 'pending', label: 'Pending review' }, { value: 'reviewed', label: 'Reviewed' }, { value: 'dismissed', label: 'Dismissed' }],
      admin: { position: 'sidebar' },
      access: { update: staffField, create: setInitialReviewState },
      hooks: { beforeValidate: [({ req, operation, value }) => operation === 'create' && req.context?.intakePermission === intakePermission ? 'pending' : value] },
    },
    { name: 'reviewNotes', type: 'textarea', maxLength: 3000, access: { update: staffField, create: staffField } },
  ],
}
