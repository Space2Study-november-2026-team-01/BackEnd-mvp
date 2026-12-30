const getUniqueFields = (message) => {
  const dupKey = message.match(/dup key:\s*\{([^}]+)\}/)
  const content = (dupKey || message.match(/\{([^}]+)\}/))[1]

  const uniqueFields = content.match(/\b(\w+)(?=:)/g).join(', ')

  return uniqueFields
}

module.exports = getUniqueFields
