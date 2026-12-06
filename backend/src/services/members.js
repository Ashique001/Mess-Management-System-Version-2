// Keeps the people who can log in (see User) in the members list: the admin is
// a member of the mess too, and so is every manager.

import { Member } from '../models/Member.js'
import { User } from '../models/User.js'

/**
 * Makes sure the admin and each manager of the mess is a member, and links
 * them. A member with the same email is linked; otherwise one is added, active
 * if the member limit allows. Returns every member of the mess.
 */
export async function ensureLoginMembers(mess) {
  const [users, members] = await Promise.all([
    User.find({ messId: mess._id, role: { $in: ['admin', 'manager'] } }),
    Member.find({ messId: mess._id }),
  ])
  let active = members.filter((m) => m.active).length

  for (const user of users) {
    if (members.some((m) => String(m.userId) === String(user._id))) continue
    const sameEmail = members.find((m) => !m.userId && m.email === user.email)
    try {
      if (sameEmail) {
        sameEmail.userId = user._id
        await sameEmail.save()
      } else {
        const room = active < mess.memberLimit
        members.push(
          await Member.create({
            messId: mess._id,
            name: user.name,
            email: user.email,
            userId: user._id,
            active: room,
          }),
        )
        if (room) active += 1
      }
    } catch (error) {
      // A request at the same moment did it first.
      if (error.code !== 11000) throw error
    }
  }
  return Member.find({ messId: mess._id }).collation({ locale: 'en' }).sort({ name: 1, _id: 1 })
}
