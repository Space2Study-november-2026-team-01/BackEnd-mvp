const bcrypt = require('bcrypt')

const SALT_ROUNDS = 12
const BCRYPT_HASH_PATTERN = /^\$2[aby]\$\d{2}\$.{53}$/

const hashPassword = async (password) => {
  return bcrypt.hash(password, SALT_ROUNDS)
}

const comparePassword = async (password, hashedPassword) => {
  return bcrypt.compare(password, hashedPassword)
}

const isBcryptHash = (value) => typeof value === 'string' && BCRYPT_HASH_PATTERN.test(value)

module.exports = {
  hashPassword,
  comparePassword,
  isBcryptHash
}
