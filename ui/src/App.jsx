import { useEffect, useState } from 'react'
import { createSignup, fetchSignups } from './api'
import './App.css'

const CATEGORY_OPTIONS = ['Student', 'Sports', 'Employees']

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  category: CATEGORY_OPTIONS[0],
}

const SAVE_STATUS = {
  READY: 'READY',
  SAVING: 'SAVING',
  SUCCESS: 'SUCCESS',
  ERROR: 'ERROR',
}

function validateField(name, value) {
  if (name === 'name') {
    return value.trim() ? '' : 'Name Required'
  }

  if (name === 'email') {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Invalid Email'
  }

  if (name === 'phone') {
    const digits = value.replace(/\D/g, '')
    return digits.length === 10 ? '' : '10-digit Phone Required'
  }

  if (name === 'category') {
    return value ? '' : 'Category Required'
  }

  return ''
}

function validateForm(fields) {
  return {
    name: validateField('name', fields.name),
    email: validateField('email', fields.email),
    phone: validateField('phone', fields.phone),
    category: validateField('category', fields.category),
  }
}

function formatPhoneInput(value) {
  const digits = value.replace(/\D/g, '').slice(0, 10)

  if (digits.length <= 3) {
    return digits
  }

  if (digits.length <= 6) {
    return `${digits.slice(0, 3)}-${digits.slice(3)}`
  }

  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
}

function App() {
  const [fields, setFields] = useState(EMPTY_FORM)
  const [fieldErrors, setFieldErrors] = useState(validateForm(EMPTY_FORM))
  const [signups, setSignups] = useState([])
  const [filterCategory, setFilterCategory] = useState('All')
  const [saveStatus, setSaveStatus] = useState(SAVE_STATUS.READY)
  const [loadError, setLoadError] = useState('')
  const [formError, setFormError] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadSignups() {
      try {
        const records = await fetchSignups(filterCategory)

        if (!ignore) {
          setSignups(records)
          setLoadError('')
        }
      } catch {
        if (!ignore) {
          setLoadError('Unable to load sign-ups right now.')
        }
      }
    }

    loadSignups()

    return () => {
      ignore = true
    }
  }, [filterCategory])

  const formErrors = validateForm(fields)
  const isFormValid = Object.values(formErrors).every((error) => !error)

  function handleFieldChange(event) {
    const { name, value } = event.target
    const nextValue = name === 'phone' ? formatPhoneInput(value) : value

    setFields((current) => ({
      ...current,
      [name]: nextValue,
    }))

    setFieldErrors((current) => ({
      ...current,
      [name]: validateField(name, nextValue),
    }))

    if (saveStatus !== SAVE_STATUS.READY) {
      setSaveStatus(SAVE_STATUS.READY)
    }

    if (formError) {
      setFormError('')
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = validateForm(fields)
    setFieldErrors(nextErrors)

    if (Object.values(nextErrors).some(Boolean)) {
      setFormError('Please fix the highlighted fields before submitting.')
      return
    }

    setFormError('')

    setSaveStatus(SAVE_STATUS.SAVING)

    try {
      const created = await createSignup({
        ...fields,
        phone: fields.phone.replace(/\D/g, ''),
      })

      setSaveStatus(SAVE_STATUS.SUCCESS)
      setFields(EMPTY_FORM)
      setFieldErrors(validateForm(EMPTY_FORM))

      setSignups((current) => {
        if (filterCategory !== 'All' && created.category !== filterCategory) {
          return current
        }

        return [created, ...current]
      })
    } catch (error) {
      setSaveStatus(SAVE_STATUS.ERROR)

      if (error.details?.errors) {
        setFieldErrors((current) => ({
          ...current,
          ...error.details.errors,
        }))
      }
    }
  }

  const statusMessage = {
    [SAVE_STATUS.READY]: 'Fill out all fields to submit.',
    [SAVE_STATUS.SAVING]: 'Saving... please wait.',
    [SAVE_STATUS.SUCCESS]: 'Saved successfully.',
    [SAVE_STATUS.ERROR]: 'The sign-up could not be saved. Try again.',
  }[saveStatus]

  return (
    <main className="page-shell">
      <section className="simple-card">
        <h1>Simple Controlled Form</h1>
        <p className="helper-text">Field-level and form-level validation with API save.</p>

        <form className="signup-form" onSubmit={handleSubmit}>
          <label className="field-row" htmlFor="name">
            <span>Name</span>
            <input
              id="name"
              name="name"
              type="text"
              value={fields.name}
              onChange={handleFieldChange}
              placeholder="Jordan Lee"
              disabled={saveStatus === SAVE_STATUS.SAVING}
            />
            <small className="field-error">{fieldErrors.name}</small>
          </label>

          <label className="field-row" htmlFor="email">
            <span>Email</span>
            <input
              id="email"
              name="email"
              type="email"
              value={fields.email}
              onChange={handleFieldChange}
              placeholder="jordan@example.com"
              disabled={saveStatus === SAVE_STATUS.SAVING}
            />
            <small className="field-error">{fieldErrors.email}</small>
          </label>

          <label className="field-row" htmlFor="phone">
            <span>Phone</span>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={fields.phone}
              onChange={handleFieldChange}
              placeholder="555-123-4567"
              disabled={saveStatus === SAVE_STATUS.SAVING}
            />
            <small className="field-error">{fieldErrors.phone}</small>
          </label>

          <label className="field-row" htmlFor="category">
            <span>Category</span>
            <select
              id="category"
              name="category"
              value={fields.category}
              onChange={handleFieldChange}
              disabled={saveStatus === SAVE_STATUS.SAVING}
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <small className="field-error">{fieldErrors.category}</small>
          </label>

          {formError ? <p className="form-error">{formError}</p> : null}
          <p className="status-text">{statusMessage}</p>

          <button
            className="submit-button"
            type="submit"
            disabled={!isFormValid || saveStatus === SAVE_STATUS.SAVING}
          >
            {saveStatus === SAVE_STATUS.SAVING ? 'Saving...' : 'Submit'}
          </button>
        </form>

        <section className="results-section">
          <div className="results-header">
            <h2>Saved Sign-ups</h2>
          </div>

          <label className="field-row" htmlFor="filterCategory">
            <span>Filter by Category</span>
            <select
              id="filterCategory"
              value={filterCategory}
              onChange={(event) => setFilterCategory(event.target.value)}
            >
              <option value="All">All</option>
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          {loadError ? <p className="load-error">{loadError}</p> : null}

          <ul className="signup-list">
            {signups.length === 0 ? (
              <li className="empty-state">No sign-ups match the current filter.</li>
            ) : (
              signups.map((signup) => (
                <li key={signup.id} className="signup-item">
                  <div>
                    <strong>{signup.name}</strong>
                    <span>{signup.email}</span>
                  </div>
                  <div>
                    <strong>{signup.category}</strong>
                    <span>{signup.phone}</span>
                  </div>
                </li>
              ))
            )}
          </ul>
        </section>
      </section>
    </main>
  )
}

export default App
