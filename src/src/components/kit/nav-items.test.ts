/// <reference types="node" />
import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { User } from '#/vendor/softr/index.js'
import { navGroups } from './nav-items.ts'

const signedInOnly = { userGroupTypes: ['LOGGED_IN_USERS'] } as const
const navigation = [
  { to: '/', label: 'Home' },
  { to: '/tasks', label: 'Tasks', group: 'Work' },
  { to: '/tasks/board', label: 'Board', group: 'Work' },
  { to: '/team', label: 'Team', group: 'Admin', visibility: signedInOnly },
  { to: '/reports', label: 'Reports' },
]
const visitor: User = { id: 'u1', email: 'a@b.c', fullName: 'A', userGroupIds: [], avatarUrl: null, avatarEditable: false, properties: {} }

test('an item the visitor is not admitted to is left out, and so is a group left empty', () => {
  const hidden = navGroups(navigation, null, '/')
  assert.deepEqual(hidden.groups.map(({ items }) => items.map((item) => item.to)), [['/', '/reports'], ['/tasks', '/tasks/board']])
  assert.equal(navGroups(navigation, visitor, '/').groups.some(({ items }) => items.some((item) => item.to === '/team')), true)
})

test('items keep their group together, the groups in the order of their first items', () => {
  const { groups } = navGroups(navigation, visitor, '/')
  assert.deepEqual(groups.map(({ name, items }) => [name, items.map((item) => item.to)]), [
    [undefined, ['/', '/reports']],
    ['Work', ['/tasks', '/tasks/board']],
    ['Admin', ['/team']],
  ])
})

test('the longest matching item is the current one', () => {
  assert.equal(navGroups(navigation, visitor, '/tasks/board').current, '/tasks/board')
  assert.equal(navGroups(navigation, visitor, '/tasks/abc').current, '/tasks')
  assert.equal(navGroups(navigation, visitor, '/').current, '/')
  assert.equal(navGroups(navigation, visitor, '/tasksx').current, undefined)
})
