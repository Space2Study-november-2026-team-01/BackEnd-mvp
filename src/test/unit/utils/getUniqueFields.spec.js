const getUniqueFields = require('~/utils/getUniqueFields')

describe('getUniqueFields', () => {
  it('reads field names from a duplicate key object', () => {
    const message =
      'E11000 duplicate key error collection: sp_project_test.users index: email_1 dup key: { email: "a@b.com" }'

    expect(getUniqueFields(message)).toBe('email')
  })

  it('ignores the collation object that precedes a case-insensitive duplicate key', () => {
    const message =
      'E11000 duplicate key error collection: sp_project_test.categories index: name_case_insensitive_unique collation: { locale: "en", strength: 2 } dup key: { name: "CollationKey(0x4737594d392d4d010b)" }'

    expect(getUniqueFields(message)).toBe('name')
  })

  it('lists every field in a compound duplicate key', () => {
    const message = 'E11000 duplicate key error dup key: { email: "a@b.com", role: "tutor" }'

    expect(getUniqueFields(message)).toBe('email, role')
  })
})
