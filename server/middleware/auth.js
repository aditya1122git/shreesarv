import jwt from 'jsonwebtoken'

export const AUTH_COOKIE = 'shreesarv_admin_session'

function jwtSecret() {
  const secret = process.env.JWT_SECRET

  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must contain at least 32 characters')
  }

  return secret
}

export function createSessionToken(admin) {
  return jwt.sign(
    { sub: admin.id, role: admin.role },
    jwtSecret(),
    { expiresIn: '8h', issuer: 'shreesarv-admin', audience: 'shreesarv-dashboard' },
  )
}

export function setSessionCookie(res, token) {
  res.cookie(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 8 * 60 * 60 * 1000,
    path: '/',
  })
}

export function clearSessionCookie(res) {
  res.clearCookie(AUTH_COOKIE, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
  })
}

export function requireAdmin(req, res, next) {
  const token = req.cookies[AUTH_COOKIE]

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' })
  }

  try {
    const payload = jwt.verify(token, jwtSecret(), {
      issuer: 'shreesarv-admin',
      audience: 'shreesarv-dashboard',
    })

    if (payload.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' })
    }

    req.adminId = payload.sub
    return next()
  } catch {
    clearSessionCookie(res)
    return res.status(401).json({ message: 'Session expired' })
  }
}
