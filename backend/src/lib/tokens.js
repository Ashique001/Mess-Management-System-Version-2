import jwt from 'jsonwebtoken'
import { getConfig } from '../config.js'

const ALGORITHM = 'HS256'

export function signToken(user) {
  const { jwtSecret, jwtExpiresIn } = getConfig()
  // The role is only named for members, whose id is not a User's.
  const claims =
    user.role === 'member' ? { v: user.tokenVersion, role: 'member' } : { v: user.tokenVersion }
  return jwt.sign(claims, jwtSecret, {
    algorithm: ALGORITHM,
    expiresIn: jwtExpiresIn,
    subject: String(user._id),
  })
}

export const verifyToken = (token) =>
  jwt.verify(token, getConfig().jwtSecret, { algorithms: [ALGORITHM] })
