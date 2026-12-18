const Subject = require('~/models/subject')

const subjectService = {
  getNamesByCategoryId: async (categoryId) => {
    const filter = categoryId ? { category: categoryId } : {}

    return await Subject.find(filter).select('_id name').lean().exec()
  }
}

module.exports = subjectService
