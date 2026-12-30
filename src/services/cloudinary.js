const crypto = require('crypto')

const { createError } = require('~/utils/errorsHelper')

const uploadError = (status, message) => createError(status, { code: 'PHOTO_UPLOAD_FAILED', message })

const uploadImage = async (file) => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET

  if (!cloudName || !apiKey || !apiSecret) {
    throw uploadError(500, 'Photo storage is not configured')
  }

  const timestamp = Math.round(Date.now() / 1000)
  const signature = crypto.createHash('sha1').update(`folder=user&timestamp=${timestamp}${apiSecret}`).digest('hex')

  const body = new FormData()
  body.append('file', new Blob([file.buffer], { type: file.mimetype }), file.originalname || 'photo')
  body.append('folder', 'user')
  body.append('timestamp', String(timestamp))
  body.append('api_key', apiKey)
  body.append('signature', signature)

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body })

  const payload = await response.json().catch(() => null)

  if (!response.ok || !payload?.secure_url) {
    const providerMessage = typeof payload?.error?.message === 'string' ? payload.error.message : ''
    throw uploadError(502, providerMessage || 'Photo storage rejected the file')
  }

  return payload.secure_url
}

module.exports = { uploadImage }
