import { beforeEach, describe, expect, it } from 'vitest'
import { Mess } from '../src/models/Mess.js'
import { api, makeMess, PASSWORD } from './helpers.js'
import { useTestDatabase } from './setup.js'

useTestDatabase()

const SHARED = 'shared-mess-password'

let admin
let mess

beforeEach(async () => {
  const created = await makeMess()
  mess = created.mess
  admin = api(created.token)
  await admin
    .post('/members')
    .send({ name: 'Arif', email: 'arif@test.example', phone: '01700000000' })
})

const memberLogin = (email, password = SHARED) =>
  api().post('/auth/login').send({ email, password })

describe('the shared member password', () => {
  it('is set by the admin only, and never shown', async () => {
    const set = await admin.put('/mess/member-password').send({ password: SHARED })
    expect(set.status).toBe(200)
    expect(set.body.memberPasswordSet).toBe(true)
    expect(JSON.stringify(set.body)).not.toContain(SHARED)
    expect((await admin.put('/mess/member-password').send({ password: 'short' })).status).toBe(400)
  })

  it('lets a member log in with their email and see only the monthly overview', async () => {
    expect((await memberLogin('arif@test.example')).status).toBe(401)
    await admin.put('/mess/member-password').send({ password: SHARED })

    const response = await memberLogin('Arif@Test.example')
    expect(response.status).toBe(200)
    expect(response.body.user).toMatchObject({
      name: 'Arif',
      email: 'arif@test.example',
      phone: '01700000000',
      role: 'member',
    })
    const member = api(response.body.token)

    expect((await member.get('/auth/me')).body.mess.name).toBe(mess.name)
    const range = 'from=2026-11-01&to=2026-11-30'
    expect((await member.get(`/reports/monthly?${range}`)).status).toBe(200)
    for (const path of [
      '/members',
      '/deposits',
      '/expenses',
      '/meals/2026-11-01',
      '/reports/dashboard',
      `/reports/settlement?${range}`,
      '/mess',
    ]) {
      expect((await member.get(path)).status).toBe(403)
    }
    expect(
      (await member.post('/members').send({ name: 'X', email: 'x@test.example' })).status,
    ).toBe(403)
    expect((await member.put('/mess/member-password').send({ password: PASSWORD })).status).toBe(
      403,
    )
    expect((await member.post('/auth/change-password').send({})).status).toBe(403)
  })

  it('shows a member their own month, without the market cost or meal rate', async () => {
    await admin.put('/mess/member-password').send({ password: SHARED })
    const arif = (await admin.get('/members')).body.items.find((m) => m.name === 'Arif')
    await admin
      .post('/members')
      .send({ name: 'Bashir', email: 'b@test.example', phone: '01800000000' })
    const bashir = (await admin.get('/members')).body.items.find((m) => m.name === 'Bashir')
    const put = (id, entry) =>
      admin.put('/meals/2026-11-02').send({ entries: [{ memberId: id, ...entry }] })
    await put(arif.id, { lunch: true, dinner: true, guestLunch: 2 })
    await admin.post('/deposits').send({ memberId: arif.id, date: '2026-11-03', amount: 500 })
    await admin.post('/deposits').send({ memberId: bashir.id, date: '2026-11-03', amount: 999 })
    await admin
      .post('/expenses')
      .send({ memberId: arif.id, date: '2026-11-03', amount: 300, description: 'Rice' })

    const member = api((await memberLogin('arif@test.example')).body.token)
    const mine = (await member.get('/reports/mine?month=2026-11')).body
    expect(mine).toMatchObject({
      deposit: 500,
      lunch: 3,
      dinner: 1,
      guestMeals: 2,
      ownMeals: 2,
      totalMeals: 4,
      mealShare: 100,
    })
    expect(mine.deposits).toHaveLength(1)
    expect(JSON.stringify(mine)).not.toContain('999')
    expect((await member.get('/reports/mine')).status).toBe(400)
    expect((await admin.get('/reports/mine?month=2026-11')).status).toBe(403)

    const monthly = (await member.get('/reports/monthly?from=2026-11-01&to=2026-11-30')).body
    expect(monthly.mealCount).toBe(4)
    expect(monthly).not.toHaveProperty('marketCost')
    expect(monthly).not.toHaveProperty('rate')
    const staff = (await admin.get('/reports/monthly?from=2026-11-01&to=2026-11-30')).body
    expect(staff).toMatchObject({ marketCost: 300 })
  })

  it('rejects a wrong password, an unknown email and an inactive member', async () => {
    await admin.put('/mess/member-password').send({ password: SHARED })
    expect((await memberLogin('arif@test.example', 'wrong-password')).status).toBe(401)
    expect((await memberLogin('nobody@test.example')).status).toBe(401)

    const list = (await admin.get('/members')).body.items
    const arif = list.find((m) => m.name === 'Arif')
    await admin.put(`/members/${arif.id}`).send({ name: 'Arif', active: false })
    expect((await memberLogin('arif@test.example')).status).toBe(401)
  })

  it('ends member logins when the password changes or is turned off', async () => {
    await admin.put('/mess/member-password').send({ password: SHARED })
    const member = api((await memberLogin('arif@test.example')).body.token)

    await admin.put('/mess/member-password').send({ password: 'another-shared-one' })
    expect((await member.get('/auth/me')).status).toBe(401)
    expect((await memberLogin('arif@test.example')).status).toBe(401)
    expect((await memberLogin('arif@test.example', 'another-shared-one')).status).toBe(200)

    await admin.delete('/mess/member-password')
    expect((await memberLogin('arif@test.example', 'another-shared-one')).status).toBe(401)
    expect((await Mess.findById(mess._id)).memberPasswordSet).toBe(false)
  })

  it('keeps messes apart, and admins out of the member login', async () => {
    await admin.put('/mess/member-password').send({ password: SHARED })
    const other = await makeMess()
    await api(other.token).put('/mess/member-password').send({ password: 'other-mess-password' })
    // Arif is only a member of the first mess.
    expect((await memberLogin('arif@test.example', 'other-mess-password')).status).toBe(401)

    // The admin is a member too but logs in the normal way.
    const adminEmail = (await admin.get('/auth/me')).body.user.email
    expect((await memberLogin(adminEmail)).status).toBe(401)
  })

  it('is refused while the mess is suspended', async () => {
    await admin.put('/mess/member-password').send({ password: SHARED })
    const member = api((await memberLogin('arif@test.example')).body.token)
    await Mess.updateOne({ _id: mess._id }, { status: 'suspended' })
    expect((await memberLogin('arif@test.example')).status).toBe(403)
    expect((await member.get('/reports/monthly?from=2026-11-01&to=2026-11-30')).status).toBe(403)
  })
})
