import { beforeEach, describe, expect, it } from 'vitest'
import { Member } from '../src/models/Member.js'
import { api, makeManager, makeMess, makeSuperAdmin } from './helpers.js'
import { useTestDatabase } from './setup.js'

useTestDatabase()

let mess
let admin
let manager

beforeEach(async () => {
  const created = await makeMess()
  mess = created.mess
  admin = api(created.token)
  manager = api((await makeManager(mess)).token)
})

const addMember = async (name = 'Arif', client = admin) =>
  (
    await client.post('/members').send({
      name,
      email: `${name.trim().toLowerCase()}@test.example`,
      phone: '01700000000',
    })
  ).body

/** Names of the members who are not the admin or a manager. */
const namesOf = async (client) =>
  (await client.get('/members')).body.items.filter((m) => !m.login).map((m) => m.name)

describe('access', () => {
  it('needs a login', async () => {
    expect((await api().get('/members')).status).toBe(401)
  })

  it('serves the admin and the manager', async () => {
    expect((await admin.get('/members')).status).toBe(200)
    expect((await manager.get('/members')).status).toBe(200)
  })

  it('needs a valid phone number for a new member, and keeps it once given', async () => {
    const base = { name: 'Nila', email: 'nila@test.example' }
    for (const phone of [undefined, '', '12', 'call me']) {
      expect((await admin.post('/members').send({ ...base, phone })).status).toBe(400)
    }
    const created = await admin.post('/members').send({ ...base, phone: '+880 1711-111111' })
    expect(created.status).toBe(201)
    const cleared = await admin.put(`/members/${created.body.id}`).send({ ...base, phone: '' })
    expect(cleared.status).toBe(400)
    const same = await admin.put(`/members/${created.body.id}`).send({ ...base, name: 'Nila B' })
    expect(same.body).toMatchObject({ name: 'Nila B', phone: '+880 1711-111111' })
  })

  it('does not take the same email twice in a mess', async () => {
    const first = await addMember('Nila')
    const again = { name: 'Other', email: 'NILA@test.example', phone: '01800000000' }
    const repeated = await admin.post('/members').send(again)
    expect(repeated.status).toBe(409)
    expect(repeated.body.error.message).toBe('A member with this email already exists.')

    // Changing another member to that email is refused too; keeping one's own is fine.
    const second = await addMember('Omar')
    const taken = await admin.put(`/members/${second.id}`).send({ ...again, name: 'Omar' })
    expect(taken.status).toBe(409)
    const own = await admin.put(`/members/${first.id}`).send({ ...again, name: 'Nila B' })
    expect(own.status).toBe(200)

    // Another mess may have a member with the same email.
    const other = api((await makeMess()).token)
    expect((await other.post('/members').send(again)).status).toBe(201)
  })

  it('lets a manager see the members but not change them', async () => {
    const arif = await addMember()
    expect((await manager.get('/members')).body.items.map((m) => m.name)).toContain('Arif')
    const person = { name: 'Zara', email: 'zara@test.example', phone: '01700000000' }
    expect((await manager.post('/members').send(person)).status).toBe(403)
    expect((await manager.put(`/members/${arif.id}`).send(person)).status).toBe(403)
    expect((await manager.delete(`/members/${arif.id}`)).status).toBe(403)
  })

  it('keeps the super admin out of mess data', async () => {
    const owner = api((await makeSuperAdmin()).token)
    expect((await owner.get('/members')).status).toBe(403)
  })

  it.each([
    ['pending', 'MESS_PENDING'],
    ['suspended', 'MESS_SUSPENDED'],
  ])('blocks a %s mess', async (status, code) => {
    const blocked = api((await makeMess({ status })).token)
    const response = await blocked.get('/members')
    expect(response.status).toBe(403)
    expect(response.body.error.code).toBe(code)
  })
})

describe('members', () => {
  it('adds, lists, changes and deletes', async () => {
    const zara = await addMember(' Zara ')
    await addMember('arif')
    const list = await admin.get('/members')
    expect(list.body.items.filter((m) => !m.login).map((m) => m.name)).toEqual(['arif', 'Zara'])

    const changed = await admin.put(`/members/${zara.id}`).send({ name: 'Z', active: false })
    expect(changed.body).toMatchObject({ name: 'Z', active: false, phone: '01700000000' })

    expect((await admin.delete(`/members/${zara.id}`)).status).toBe(204)
    expect((await admin.delete(`/members/${zara.id}`)).status).toBe(404)
    expect((await admin.delete('/members/not-an-id')).status).toBe(404)
  })

  it('needs a name', async () => {
    const response = await admin
      .post('/members')
      .send({ name: '  ', email: 'a@test.example', phone: '01700000000' })
    expect(response.status).toBe(400)
    expect(response.body.error.message).toBe('Please enter member name.')
  })

  it('needs an email for a new member', async () => {
    const missing = await admin.post('/members').send({ name: 'A' })
    expect(missing.body.error.message).toBe('Please enter an email address.')
    const wrong = await admin.post('/members').send({ name: 'A', email: 'nope' })
    expect(wrong.body.error.message).toBe('Please enter a valid email address.')
  })

  it('does not let an email be removed, but allows older members without one', async () => {
    const member = await addMember()
    const removed = await admin.put(`/members/${member.id}`).send({ name: 'A', email: '' })
    expect(removed.status).toBe(400)

    const old = await Member.create({ messId: mess._id, name: 'Old' })
    const edited = await admin.put(`/members/${old.id}`).send({ name: 'Older', email: '' })
    expect(edited.body).toMatchObject({ name: 'Older', email: '' })
  })

  it('keeps members who have records', async () => {
    const member = await addMember()
    await manager.post('/deposits').send({ memberId: member.id, date: '2026-11-01', amount: '10' })
    const response = await admin.delete(`/members/${member.id}`)
    expect(response.status).toBe(409)
    expect(response.body.error.message).toContain('Inactive')
  })

  it('enforces the limit on active members', async () => {
    const small = api((await makeMess({ memberLimit: 1 })).token)
    const first = await addMember('One', small)
    expect(
      (
        await small
          .post('/members')
          .send({ name: 'Two', email: 'two@test.example', phone: '01700000000' })
      ).status,
    ).toBe(409)

    const inactive = await small
      .post('/members')
      .send({ name: 'Two', email: 'two@test.example', active: false, phone: '01700000000' })
    expect(inactive.status).toBe(201)
    const activate = await small
      .put(`/members/${inactive.body.id}`)
      .send({ name: 'Two', active: true })
    expect(activate.status).toBe(409)
    // Editing someone who is already active is still allowed.
    const edit = await small.put(`/members/${first.id}`).send({ name: 'Uno', active: true })
    expect(edit.status).toBe(200)
  })
})

describe('deposits and expenses', () => {
  it('stores money exactly and returns it with the member name', async () => {
    const member = await addMember()
    const created = await manager
      .post('/deposits')
      .send({ memberId: member.id, date: '2026-11-01', amount: '1250.55' })
    expect(created.status).toBe(201)
    expect(created.body).toMatchObject({ amount: 1250.55, memberName: 'Arif' })
  })

  it.each(['', 'abc', '0', '-5', '1.234', '1e3', '99999999999', null])(
    'rejects the amount %s',
    async (amount) => {
      const member = await addMember()
      const response = await manager
        .post('/deposits')
        .send({ memberId: member.id, date: '2026-11-01', amount })
      expect(response.status).toBe(400)
    },
  )

  it('needs a member, a real date and a description', async () => {
    const noMember = await manager
      .post('/deposits')
      .send({ memberId: '', date: '2026-11-01', amount: 5 })
    expect(noMember.body.error.message).toBe('Please select a member.')

    const noDescription = await manager
      .post('/expenses')
      .send({ date: '2026-11-01', amount: 5, description: '' })
    expect(noDescription.body.error.message).toBe('Please enter description.')

    const badDate = await manager
      .post('/expenses')
      .send({ date: '2026-02-30', amount: 5, description: 'x' })
    expect(badDate.body.error.message).toBe('Please choose a valid date.')
  })

  it('pages through expenses, newest first', async () => {
    for (const day of ['01', '03', '02']) {
      await manager
        .post('/expenses')
        .send({ date: `2026-11-${day}`, amount: 10, description: `Day ${day}` })
    }
    const page = await manager.get('/expenses?limit=2&page=2')
    expect(page.body).toMatchObject({ page: 2, pages: 2, total: 3 })
    expect(page.body.items.map((e) => e.date)).toEqual(['2026-11-01'])
  })

  it('updates and deletes an expense', async () => {
    const created = await manager
      .post('/expenses')
      .send({ date: '2026-11-01', amount: 10, description: 'Rice' })
    const updated = await manager
      .put(`/expenses/${created.body.id}`)
      .send({ date: '2026-11-02', amount: '12.5', description: 'Oil' })
    expect(updated.body).toMatchObject({ amount: 12.5, description: 'Oil' })
    expect((await manager.delete(`/expenses/${created.body.id}`)).status).toBe(204)
  })
})

describe('meals', () => {
  const save = (entries, date = '2026-11-01') => manager.put(`/meals/${date}`).send({ entries })

  it('saves a day once, however often it is sent', async () => {
    const member = await addMember()
    const entry = { memberId: member.id, lunch: true, dinner: true }
    await save([entry])
    const again = await save([entry])
    expect(again.body.members).toMatchObject([{ lunch: true, dinner: true }])
    expect((await manager.get('/reports/dashboard')).body.totalMeals).toBe(2)
  })

  it('removes unticked meals and keeps members who are not listed', async () => {
    const one = await addMember('One')
    const two = await addMember('Two')
    await save([
      { memberId: one.id, lunch: true, dinner: false },
      { memberId: two.id, lunch: true, dinner: false },
    ])
    const response = await save([{ memberId: one.id, lunch: false, dinner: false }])
    expect(response.body.members.map((m) => m.lunch)).toEqual([false, true])
  })

  it('keeps guest meals and counts them for the member', async () => {
    const member = await addMember()
    const entry = {
      memberId: member.id,
      lunch: true,
      dinner: false,
      guestLunch: 2,
      guestDinner: 1,
      guestNote: ' Cousins ',
    }
    const saved = await save([entry])
    expect(saved.body.members[0]).toMatchObject({ guestLunch: 2, guestNote: 'Cousins' })

    const range = 'from=2026-11-01&to=2026-11-30'
    expect((await manager.get('/reports/dashboard')).body.totalMeals).toBe(4)
    const settled = await manager.get(`/reports/settlement?${range}`)
    expect(settled.body.rows[0].meals).toBe(4)
    const monthly = await manager.get(`/reports/monthly?${range}`)
    expect(monthly.body.summary[0]).toMatchObject({ lunch: 3, dinner: 1, guests: 3, total: 4 })
    expect(monthly.body.days[0].total).toBe(4)
  })

  it('keeps a day with guests only, and drops the note with the guests', async () => {
    const member = await addMember()
    const entry = { memberId: member.id, lunch: false, dinner: false }
    const only = await save([{ ...entry, guestDinner: 1, guestNote: 'Friend' }])
    expect(only.body.members[0]).toMatchObject({ guestDinner: 1, guestNote: 'Friend' })
    const gone = await save([{ ...entry, guestNote: 'Friend' }])
    expect(gone.body.members[0]).toMatchObject({ guestDinner: 0, guestNote: '' })
  })

  it.each([-1, 1.5, 51, '2'])('rejects %s guest meals', async (guestLunch) => {
    const member = await addMember()
    const response = await save([{ memberId: member.id, lunch: true, dinner: true, guestLunch }])
    expect(response.status).toBe(400)
  })

  it('rejects a bad date, a repeated member and an unknown member', async () => {
    const member = await addMember()
    const entry = { memberId: member.id, lunch: true, dinner: false }
    expect((await save([entry], '2026-02-30')).status).toBe(400)
    expect((await save([entry, entry])).status).toBe(400)
    expect((await save([{ ...entry, memberId: 'a'.repeat(24) }])).status).toBe(400)
    expect((await save([])).status).toBe(400)
  })
})

describe('reports', () => {
  beforeEach(async () => {
    const member = await addMember()
    await manager.post('/deposits').send({ memberId: member.id, date: '2026-11-01', amount: 500 })
    await manager.post('/expenses').send({ date: '2026-11-02', amount: 300, description: 'Rice' })
    await manager
      .put('/meals/2026-11-02')
      .send({ entries: [{ memberId: member.id, lunch: true, dinner: true }] })
    // Outside the reported period.
    await manager.post('/expenses').send({ date: '2026-10-31', amount: 90, description: 'Eggs' })
  })

  const range = 'from=2026-11-01&to=2026-11-30'

  it('settles the chosen period only', async () => {
    const response = await manager.get(`/reports/settlement?${range}`)
    expect(response.body).toMatchObject({ marketCost: 300, mealCount: 2, rate: 150 })
    expect(response.body.rows[0]).toMatchObject({ cost: 300, deposit: 500, balance: 200 })
  })

  it('builds the monthly sheet', async () => {
    const response = await manager.get(`/reports/monthly?${range}`)
    expect(response.body.days).toHaveLength(30)
    expect(response.body.summary[0]).toMatchObject({ lunch: 1, dinner: 1, share: 100 })
  })

  it('totals everything on the dashboard', async () => {
    const response = await manager.get('/reports/dashboard')
    expect(response.body).toMatchObject({
      activeMembers: 1,
      totalDeposit: 500,
      totalExpense: 390,
      totalMeals: 2,
      rate: 195,
    })
    expect(response.body.recentActivities).toHaveLength(5)
  })

  it('shows one month on the dashboard, with the cash carried over', async () => {
    const response = await manager.get('/reports/dashboard?month=2026-10')
    expect(response.body).toMatchObject({
      totalDeposit: 0,
      totalExpense: 90,
      totalMeals: 0,
      cashInHand: 110,
    })
    expect(response.body.recentActivities).toHaveLength(1)
  })

  it('lists one month of deposits and expenses', async () => {
    const expenses = await manager.get('/expenses?month=2026-11')
    expect(expenses.body.items.map((e) => e.date)).toEqual(['2026-11-02'])
    expect((await manager.get('/deposits?month=2026-11')).body.total).toBe(1)
    expect((await manager.get('/deposits?month=2026-10')).body.items).toEqual([])
    expect((await manager.get('/deposits?month=2026-13')).status).toBe(400)
  })

  it('rejects a reversed or too long period', async () => {
    const reversed = await manager.get('/reports/settlement?from=2026-11-02&to=2026-11-01')
    const long = await manager.get('/reports/monthly?from=2024-01-01&to=2026-01-01')
    expect(reversed.status).toBe(400)
    expect(long.status).toBe(400)
  })
})

describe('tenant isolation', () => {
  it('hides one mess from another', async () => {
    const member = await addMember('Private')
    const deposit = await manager
      .post('/deposits')
      .send({ memberId: member.id, date: '2026-11-01', amount: 5 })
    const expense = await manager
      .post('/expenses')
      .send({ date: '2026-11-01', amount: 5, description: 'Secret' })
    await manager
      .put('/meals/2026-11-01')
      .send({ entries: [{ memberId: member.id, lunch: true, dinner: true }] })

    const outsider = api((await makeMess()).token)
    const range = 'from=2026-11-01&to=2026-11-30'

    expect(await namesOf(outsider)).toEqual([])
    expect((await outsider.get('/deposits')).body.total).toBe(0)
    expect((await outsider.get('/expenses')).body.total).toBe(0)
    const seen = (await outsider.get('/meals/2026-11-01')).body.members
    expect(seen.filter((m) => !m.login && m.name === 'Private')).toEqual([])
    expect(seen.every((m) => !m.lunch && !m.dinner)).toBe(true)
    expect((await outsider.get('/reports/dashboard')).body.totalMeals).toBe(0)
    const settled = (await outsider.get(`/reports/settlement?${range}`)).body.rows
    expect(settled.every((row) => row.deposit === 0 && row.meals === 0)).toBe(true)
    expect((await outsider.get(`/reports/monthly?${range}`)).body.mealCount).toBe(0)

    // Knowing an id is not enough to change or delete it.
    const attempts = [
      outsider.put(`/members/${member.id}`).send({ name: 'x' }),
      outsider.delete(`/members/${member.id}`),
      outsider.delete(`/deposits/${deposit.body.id}`),
      outsider.delete(`/expenses/${expense.body.id}`),
    ]
    for (const response of await Promise.all(attempts)) expect(response.status).toBe(404)

    const theirDeposit = await outsider
      .post('/deposits')
      .send({ memberId: member.id, date: '2026-11-01', amount: 5 })
    const theirMeal = await outsider
      .put('/meals/2026-11-01')
      .send({ entries: [{ memberId: member.id, lunch: false, dinner: false }] })
    expect(theirDeposit.status).toBe(400)
    expect(theirMeal.status).toBe(400)
    expect((await manager.get('/reports/dashboard')).body.totalMeals).toBe(2)
  })

  it('ignores a messId sent by the client', async () => {
    const other = await makeMess()
    await admin.post('/members').send({
      name: 'Mine',
      email: 'mine@test.example',
      messId: String(other.mess._id),
      phone: '01700000000',
    })
    expect(await namesOf(api(other.token))).toEqual([])
  })
})
