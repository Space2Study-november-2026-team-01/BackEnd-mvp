const tokenService = require('~/services/token')
const emailService = require('~/services/email')
const crypto = require('node:crypto')
const { getUserByEmail, createUser, privateUpdateUser, getUserById } = require('~/services/user')
const { verifyGoogleToken } = require('~/services/googleAuth')
const { createError } = require('~/utils/errorsHelper')
const { comparePassword, isBcryptHash } = require('~/utils/password')
const {
  EMAIL_NOT_CONFIRMED,
  INCORRECT_CREDENTIALS,
  BAD_RESET_TOKEN,
  BAD_CONFIRM_TOKEN,
  BAD_REFRESH_TOKEN,
  USER_NOT_FOUND,
  BAD_REQUEST
} = require('~/consts/errors')
const emailSubject = require('~/consts/emailSubject')
const {
  tokenNames: { REFRESH_TOKEN, RESET_TOKEN, CONFIRM_TOKEN }
} = require('~/consts/auth')
const {
  lengths: { MAX_NAME_LENGTH }
} = require('~/consts/validation')

const authService = {
  signup: async (role, firstName, lastName, email, password, language) => {
    const user = await createUser(role, firstName, lastName, email, password, language)

    const confirmToken = tokenService.generateConfirmToken({ id: user._id, role })
    await tokenService.saveToken(user._id, confirmToken, CONFIRM_TOKEN)
    await emailService.sendEmail(email, emailSubject.EMAIL_CONFIRMATION, language, { confirmToken, email, firstName })
    return {
      userId: user._id,
      userEmail: user.email
    }
  },

  confirmEmail: async (confirmToken) => {
    const tokenData = tokenService.validateConfirmToken(confirmToken)

    if (!tokenData) {
      throw createError(400, BAD_CONFIRM_TOKEN)
    }

    const tokenFromDB = await tokenService.findToken(confirmToken, CONFIRM_TOKEN)

    if (!tokenFromDB || String(tokenFromDB.user) !== tokenData.id) {
      throw createError(400, BAD_CONFIRM_TOKEN)
    }

    const { id: userId } = tokenData

    await privateUpdateUser(userId, { isEmailConfirmed: true })
    await tokenService.saveToken(userId, null, CONFIRM_TOKEN)
  },

  login: async (email, password, isFromGoogle) => {
    const user = await getUserByEmail(email)

    if (!user) {
      throw createError(401, USER_NOT_FOUND)
    }

    if (!isFromGoogle) {
      const storedPassword = user.password
      const passwordMatches = isBcryptHash(storedPassword)
        ? await comparePassword(password, storedPassword)
        : password === storedPassword

      if (!passwordMatches) {
        throw createError(401, INCORRECT_CREDENTIALS)
      }

      if (!isBcryptHash(storedPassword)) {
        await privateUpdateUser(user._id, { password })
      }
    }

    const { _id, lastLoginAs, isFirstLogin, isEmailConfirmed } = user

    if (!isEmailConfirmed) {
      throw createError(401, EMAIL_NOT_CONFIRMED)
    }

    const tokens = tokenService.generateTokens({ id: _id, role: lastLoginAs, isFirstLogin })
    await tokenService.saveToken(_id, tokens.refreshToken, REFRESH_TOKEN)

    if (isFirstLogin) {
      await privateUpdateUser(_id, { isFirstLogin: false })
    }

    await privateUpdateUser(_id, { lastLogin: new Date() })

    return tokens
  },

  googleLogin: async (token, role) => {
    const payload = await verifyGoogleToken(token)
    const email = payload.email.toLowerCase()
    let firstName = payload.given_name
    let lastName = payload.family_name

    if (!firstName || !lastName) {
      const nameParts = payload.name?.trim().split(/\s+/).filter(Boolean) || []

      firstName = firstName || nameParts[0]
      lastName = lastName || nameParts.slice(1).join(' ')
    }

    if (!firstName || !lastName) {
      throw createError(400, BAD_REQUEST)
    }

    let user = await getUserByEmail(email)

    if (!user) {
      if (!role) {
        throw createError(400, BAD_REQUEST)
      }

      if (firstName.length > MAX_NAME_LENGTH || lastName.length > MAX_NAME_LENGTH) {
        throw createError(400, BAD_REQUEST)
      }

      const randomPassword = crypto.randomBytes(32).toString('hex')

      await createUser(role, firstName, lastName, email, randomPassword, undefined, true)
    } else if (!user.isEmailConfirmed) {
      const randomPassword = crypto.randomBytes(32).toString('hex')

      await privateUpdateUser(user._id, {
        password: randomPassword,
        isEmailConfirmed: true
      })
    }

    return authService.login(email, null, true)
  },

  logout: async (refreshToken) => {
    await tokenService.removeRefreshToken(refreshToken)
  },

  refreshAccessToken: async (refreshToken) => {
    const tokenData = tokenService.validateRefreshToken(refreshToken)
    const tokenFromDB = await tokenService.findToken(refreshToken, REFRESH_TOKEN)

    if (!tokenData || !tokenFromDB) {
      throw createError(400, BAD_REFRESH_TOKEN)
    }

    const user = await getUserById(tokenData.id)

    if (!user) {
      throw createError(401, USER_NOT_FOUND)
    }

    const { _id, lastLoginAs, isFirstLogin } = user

    const tokens = tokenService.generateTokens({ id: _id, role: lastLoginAs, isFirstLogin })
    await tokenService.saveToken(_id, tokens.refreshToken, REFRESH_TOKEN)

    return tokens
  },

  sendResetPasswordEmail: async (email, language) => {
    const user = await getUserByEmail(email)

    if (!user) {
      throw createError(404, USER_NOT_FOUND)
    }

    const { _id, firstName } = user

    const resetToken = tokenService.generateResetToken({ id: _id, firstName, email })
    await tokenService.saveToken(_id, resetToken, RESET_TOKEN)

    await emailService.sendEmail(email, emailSubject.RESET_PASSWORD, language, { resetToken, email, firstName })
  },

  updatePassword: async (resetToken, password, language) => {
    const tokenData = tokenService.validateResetToken(resetToken)
    const tokenFromDB = await tokenService.findToken(resetToken, RESET_TOKEN)

    if (!tokenData || !tokenFromDB) {
      throw createError(400, BAD_RESET_TOKEN)
    }

    const { id: userId, firstName, email } = tokenData
    await privateUpdateUser(userId, { password })

    await tokenService.removeResetToken(userId)

    await emailService.sendEmail(email, emailSubject.SUCCESSFUL_PASSWORD_RESET, language, {
      firstName
    })
  }
}

module.exports = authService
