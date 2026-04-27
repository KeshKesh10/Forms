const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^\d{10}$/

function validateRegistration(payload) {
  const errors = {}

  if (!payload.name || !payload.name.trim()) {
    errors.name = 'Name Required'
  }

  if (!payload.email || !EMAIL_PATTERN.test(payload.email.trim())) {
    errors.email = 'Invalid Email'
  }

  if (!payload.phone || !PHONE_PATTERN.test(payload.phone.replace(/\D/g, ''))) {
    errors.phone = '10-digit Phone Required'
  }

  if (!payload.category || !payload.category.trim()) {
    errors.category = 'Category Required'
  }

  return errors
}

module.exports = {
  validateRegistration,
}