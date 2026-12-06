import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Member } from '../src/models/Member.js'
import { Mess } from '../src/models/Mess.js'
import { User } from '../src/models/User.js'
import { api, makeManager, makeMess, makeSuperAdmin, PASSWORD } from './helpers.js'
import { useTestDatabase } from './setup.js'

useTestDatabase()

let owner

beforeEach(async () => {
  owner = api((await makeSuperAdmin()).token)
})

const login = (email, password = PASSWORD) => api().post('/auth/login').send({ email, password })

describe('access', () => {
  it('is for the super admin only', async () => {
    const { mess, token } = await makeMess()
    const manager = await makeManager(mess)
    for (const client of [api(token), api(manager.token)]) {
      expect((await client.get('/platform/messes')).status).toBe(403)
      expect((await client.patch(`/platform/messes/${mess._id}`).send({})).status).toBe(403)
    }
    expect((await api().get('/platform/stats')).status).toBe(401)
  })
})

describe('messes', () => {
  it('counts and lists them with admin and members', async () => {
    const { mess, token } = await makeMess()
    await makeMess({ status: 'pending' })
    await api(token)
      .post('/members')
      .send({ name: 'Arif', email: 'arif@test.example', phone: '01700000000' })

    const stats = await owner.get('/platform/stats')
    expect(stats.body).toEqual({
      messes: { total: 2, pending: 1, active: 1, suspended: 0 },
      activeMembers: 1,
      users: 2,
    })

    const pending = await owner.get('/platform/messes?status=pending')
    expect(pending.body.total).toBe(1)

    const search = await owner.get(`/platform/messes?search=${encodeURIComponent(mess.name)}`)
    expect(search.body.items[0]).toMatchObject({
      activeMembers: 1,
      admin: { name: expect.any(String) },
    })
  })

  it('shows growth by month', async () => {
    const { token } = await makeMess()
    await makeMess({ status: 'pending' })
    await api(token)
      .post('/members')
      .send({ name: 'Arif', email: 'arif@test.example', phone: '01700000000' })
    await api(token)
      .post('/members')
      .send({ name: 'Left', email: 'left@test.example', active: false, phone: '01700000000' })

    const growth = await owner.get('/platform/growth?months=3')
    expect(growth.status).toBe(200)
    expect(growth.body.messes).toHaveLength(3)
    expect(growth.body.messes[0]).toMatchObject({ added: 0, total: 0 })
    expect(growth.body.messes[2]).toMatchObject({ added: 2, total: 2 })
    expect(growth.body.activeMembers[2]).toMatchObject({ added: 1, total: 1 })

    // An unreasonable number of months falls back to six.
    expect((await owner.get('/platform/growth?months=999')).body.messes).toHaveLength(6)
    expect((await api(token).get('/platform/growth')).status).toBe(403)
  })

  it('treats search text as plain text', async () => {
    await makeMess()
    const response = await owner.get(`/platform/messes?search=${encodeURIComponent('.*(')}`)
    expect(response.status).toBe(200)
    expect(response.body.total).toBe(0)
  })

  it('creates an active mess whose admin can log in', async () => {
    const response = await owner.post('/platform/messes').send({
      messName: 'Lake View',
      name: 'Karim',
      email: 'karim@test.example',
      password: PASSWORD,
      memberLimit: 12,
    })
    expect(response.status).toBe(201)
    expect(response.body).toMatchObject({ status: 'active', memberLimit: 12 })
    expect((await login('karim@test.example')).body.user.role).toBe('admin')
  })

  it('approves and suspends, taking effect at once', async () => {
    const { mess, token } = await makeMess({ status: 'pending' })
    const client = api(token)
    expect((await client.get('/members')).status).toBe(403)

    await owner.patch(`/platform/messes/${mess._id}`).send({ status: 'active' })
    expect((await client.get('/members')).status).toBe(200)

    await owner.patch(`/platform/messes/${mess._id}`).send({ status: 'suspended' })
    expect((await client.get('/members')).body.error.code).toBe('MESS_SUSPENDED')
  })

  it('rejects empty or unknown changes', async () => {
    const { mess } = await makeMess()
    const path = `/platform/messes/${mess._id}`
    expect((await owner.patch(path).send({})).status).toBe(400)
    expect((await owner.patch(path).send({ status: 'gone' })).status).toBe(400)
    expect((await owner.patch(path).send({ memberLimit: 0 })).status).toBe(400)
    expect((await owner.patch('/platform/messes/nope').send({})).status).toBe(404)
  })

  it('resets the password of a user of that mess only', async () => {
    const one = await makeMess()
    const two = await makeMess()
    const body = { password: 'brand-new-password' }

    const wrongMess = await owner
      .post(`/platform/messes/${two.mess._id}/users/${one.user._id}/password`)
      .send(body)
    expect(wrongMess.status).toBe(404)

    const reset = await owner
      .post(`/platform/messes/${one.mess._id}/users/${one.user._id}/password`)
      .send(body)
    expect(reset.status).toBe(204)
    expect((await api(one.token).get('/auth/me')).status).toBe(401)
    expect((await login(one.user.email, body.password)).status).toBe(200)
  })

  it('deletes a mess and its data after confirmation', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    const doomed = await makeMess()
    const kept = await makeMess()
    await api(doomed.token)
      .post('/members')
      .send({ name: 'Gone', email: 'gone@test.example', phone: '01700000000' })
    await api(kept.token)
      .post('/members')
      .send({ name: 'Stays', email: 'stays@test.example', phone: '01700000000' })
    const path = `/platform/messes/${doomed.mess._id}`

    expect((await owner.delete(path).send({ confirmName: 'wrong' })).status).toBe(400)
    expect((await owner.delete(path).send({ confirmName: doomed.mess.name })).status).toBe(204)

    expect(await Mess.countDocuments()).toBe(1)
    expect((await Member.find()).map((m) => m.name)).toEqual(['Stays'])
    expect(await User.countDocuments({ messId: doomed.mess._id })).toBe(0)
    expect((await api(doomed.token).get('/auth/me')).status).toBe(401)
    vi.restoreAllMocks()
  })
})

describe('managers', () => {
  let mess
  let admin

  beforeEach(async () => {
    const created = await makeMess()
    mess = created.mess
    admin = api(created.token)
  })

  const addMember = async (name, email = `${name.toLowerCase()}@test.example`) =>
    (await admin.post('/members').send({ name, email, phone: '01700000000' })).body

  it('lists the admin as a member', async () => {
    const { items } = (await admin.get('/members')).body
    expect(items).toHaveLength(1)
    expect(items[0]).toMatchObject({ login: 'admin', active: true })
    // Asking again does not add the admin twice.
    expect((await admin.get('/members')).body.items).toHaveLength(1)
  })

  it('lets the admin make a member a manager who logs in with their email', async () => {
    const sumon = await addMember('Sumon')
    const made = await admin.post(`/members/${sumon.id}/manager`).send({ password: PASSWORD })
    expect(made.status).toBe(201)
    expect(made.body.login).toBe('manager')

    const manager = api((await login('sumon@test.example')).body.token)
    expect((await manager.get('/members')).status).toBe(200)
    expect((await manager.put('/mess').send({ name: 'Mine now' })).status).toBe(403)
    // A manager cannot assign other managers.
    const arif = await addMember('Arif')
    expect(
      (await manager.post(`/members/${arif.id}/manager`).send({ password: PASSWORD })).status,
    ).toBe(403)
  })

  it('allows at most two managers', async () => {
    const [a, b, c] = [await addMember('A'), await addMember('B'), await addMember('C')]
    for (const member of [a, b]) {
      const made = await admin.post(`/members/${member.id}/manager`).send({ password: PASSWORD })
      expect(made.status).toBe(201)
    }
    const third = await admin.post(`/members/${c.id}/manager`).send({ password: PASSWORD })
    expect(third.status).toBe(409)
    expect(third.body.error.message).toMatch(/at most 2 managers/)
  })

  it('needs an email address and a long enough password', async () => {
    const old = await Member.create({ messId: mess._id, name: 'Old' })
    const noEmail = await admin.post(`/members/${old.id}/manager`).send({ password: PASSWORD })
    expect(noEmail.status).toBe(400)
    const arif = await addMember('Arif')
    const short = await admin.post(`/members/${arif.id}/manager`).send({ password: 'short' })
    expect(short.status).toBe(400)
  })

  it('does not make an inactive member a manager', async () => {
    const left = (
      await admin
        .post('/members')
        .send({ name: 'Left', email: 'left@test.example', active: false, phone: '01700000000' })
    ).body
    const made = await admin.post(`/members/${left.id}/manager`).send({ password: PASSWORD })
    expect(made.status).toBe(400)
    expect(made.body.error.message).toMatch(/inactive/)
  })

  it('sets a new password and takes the manager role away', async () => {
    const sumon = await addMember('Sumon')
    await admin.post(`/members/${sumon.id}/manager`).send({ password: PASSWORD })
    const old = api((await login('sumon@test.example')).body.token)

    const path = `/members/${sumon.id}/manager`
    await admin.patch(path).send({ password: 'brand-new-password' })
    expect((await old.get('/members')).status).toBe(401)
    expect((await login('sumon@test.example', 'brand-new-password')).status).toBe(200)

    const removed = await admin.delete(path)
    expect(removed.body.login).toBeNull()
    expect((await login('sumon@test.example', 'brand-new-password')).status).toBe(401)
    expect((await admin.get('/members')).body.items.map((m) => m.name)).toContain('Sumon')
  })

  it('links managers made earlier, and keeps the admin and other messes safe', async () => {
    const earlier = await makeManager(mess)
    const { items } = (await admin.get('/members')).body
    expect(items.map((m) => m.login).sort()).toEqual(['admin', 'manager'])

    const self = items.find((m) => m.login === 'admin')
    expect((await admin.delete(`/members/${self.id}`)).status).toBe(409)
    expect(
      (await admin.post(`/members/${self.id}/manager`).send({ password: PASSWORD })).status,
    ).toBe(409)

    const other = await makeMess()
    const theirs = (await api(other.token).get('/members')).body.items[0]
    expect(
      (await admin.post(`/members/${theirs.id}/manager`).send({ password: PASSWORD })).status,
    ).toBe(404)

    // Deleting a manager's member record ends their login too.
    const manager = items.find((m) => m.login === 'manager')
    expect((await admin.delete(`/members/${manager.id}`)).status).toBe(204)
    expect((await api(earlier.token).get('/members')).status).toBe(401)
  })

  it('does not let a login email be changed from the members list', async () => {
    const sumon = await addMember('Sumon')
    await admin.post(`/members/${sumon.id}/manager`).send({ password: PASSWORD })
    const changed = await admin
      .put(`/members/${sumon.id}`)
      .send({ name: 'Sumon', email: 'new@test.example' })
    expect(changed.status).toBe(409)
    const renamed = await admin
      .put(`/members/${sumon.id}`)
      .send({ name: 'Sumon Ali', email: 'sumon@test.example' })
    expect(renamed.body.name).toBe('Sumon Ali')
  })

  it('updates the mess details but not its status or limit', async () => {
    const response = await admin
      .put('/mess')
      .send({ name: 'New Name', phone: '019', status: 'suspended', memberLimit: 999 })
    expect(response.body).toMatchObject({ name: 'New Name', status: 'active', memberLimit: 50 })
  })
})
