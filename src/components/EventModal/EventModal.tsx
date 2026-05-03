import { useState, type CSSProperties, type FormEvent } from 'react'
import { FiX } from 'react-icons/fi'
import { EVENT_COLORS } from '../../constants/eventColors'
import { EVENT_TITLE_MAX_LENGTH, type EventFormValues } from '../../types/event'
import { getDateStart, getTodayStart } from '../../utils/calendarHelpers'
import './EventModal.scss'

type EventModalMode = 'create' | 'edit'

type EventModalProps = {
  isOpen: boolean
  mode: EventModalMode
  initialValues: EventFormValues
  anchorPosition: {
    x: number
    y: number
  }
  onClose: () => void
  onDelete?: () => void
  onSubmit: (values: EventFormValues) => void
}

type EventFormErrors = Partial<Record<keyof EventFormValues, string>>

const popoverWidth = 250
const popoverHeight = 380
const viewportGap = 16
const anchorGap = 12

export const EventModal = ({
  isOpen,
  mode,
  initialValues,
  anchorPosition,
  onClose,
  onDelete,
  onSubmit,
}: EventModalProps) => {
  const [values, setValues] = useState<EventFormValues>(initialValues)
  const [errors, setErrors] = useState<EventFormErrors>({})

  if (!isOpen) {
    return null
  }

  const title = mode === 'edit' ? 'Edit event' : 'Add event'
  const submitLabel = mode === 'edit' ? 'EDIT' : 'Save'
  const cancelLabel = mode === 'edit' ? 'DISCARD' : 'Cancel'
  const handleCancelClick = mode === 'edit' && onDelete ? onDelete : onClose
  const shouldPlaceAbove =
    anchorPosition.y + anchorGap + popoverHeight > window.innerHeight - viewportGap

  const modalLeft = Math.min(
    Math.max(anchorPosition.x, viewportGap + popoverWidth / 2),
    window.innerWidth - viewportGap - popoverWidth / 2,
  )

  const modalTop = shouldPlaceAbove
    ? Math.max(viewportGap, anchorPosition.y - anchorGap - popoverHeight)
    : Math.min(
        anchorPosition.y + anchorGap,
        window.innerHeight - viewportGap - popoverHeight,
      )

  const updateField = (field: keyof EventFormValues, value: string) => {
    setValues((currentValues) => ({
      ...currentValues,
      [field]: value,
    }))

    setErrors((currentErrors) => {
      const nextErrors = { ...currentErrors }
      delete nextErrors[field]

      return nextErrors
    })
  }

  const validate = () => {
    const nextErrors: EventFormErrors = {}

    const trimmedTitle = values.title.trim()

    if (!trimmedTitle) {
      nextErrors.title = 'Enter event title'
    } else if (trimmedTitle.length > EVENT_TITLE_MAX_LENGTH) {
      nextErrors.title = `Max ${EVENT_TITLE_MAX_LENGTH} characters`
    }

    if (!values.date) {
      nextErrors.date = 'Choose date'
    }

    if (!values.allDay && !values.time) {
      nextErrors.time = 'Choose time'
    }

    if (values.date && (values.allDay || values.time)) {
      const selectedDateTime = values.allDay
        ? getDateStart(values.date)
        : new Date(`${values.date}T${values.time}`)

      const minDateTime = values.allDay ? getTodayStart() : new Date()

      if (selectedDateTime < minDateTime) {
        nextErrors.date = 'Past date is not allowed'
      }
    }

    if (!values.color) {
      nextErrors.color = 'Choose color'
    }

    if (!values.notes.trim()) {
      nextErrors.notes = 'Enter notes'
    }

    setErrors(nextErrors)

    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!validate()) {
      return
    }

    onSubmit({
      ...values,
      title: values.title.trim(),
      notes: values.notes.trim(),
    })
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className={`event-modal${shouldPlaceAbove ? ' event-modal--above' : ''}`}
        style={
          {
            '--event-modal-left': `${modalLeft}px`,
            '--event-modal-top': `${modalTop}px`,
            '--event-modal-arrow-left': `${
              anchorPosition.x - modalLeft + popoverWidth / 2
            }px`,
          } as CSSProperties
        }
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <form className="event-modal__form" noValidate onSubmit={handleSubmit}>
          <div className="event-modal__header">
            <h2 id="event-modal-title">{title}</h2>

            <button
              className="event-modal__close"
              type="button"
              onClick={onClose}
            >
              <FiX />
            </button>
          </div>

          <div className="event-modal__body">
            <label className="event-modal__field">
              <span>Event name</span>

              <input
                type="text"
                value={values.title}
                maxLength={EVENT_TITLE_MAX_LENGTH}
                onChange={(event) => updateField('title', event.target.value)}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? 'event-title-error' : undefined}
              />

              {errors.title && (
                <small id="event-title-error" className="event-modal__error">
                  {errors.title}
                </small>
              )}
            </label>

            <label className="event-modal__field">
              <span>Event date</span>

              <div className="event-modal__input-with-icon">
                <input
                  type="date"
                  value={values.date}
                  onChange={(event) => updateField('date', event.target.value)}
                  aria-invalid={Boolean(errors.date)}
                  aria-describedby={errors.date ? 'event-date-error' : undefined}
                />
              </div>

              {errors.date && (
                <small id="event-date-error" className="event-modal__error">
                  {errors.date}
                </small>
              )}
            </label>

            {!values.allDay && (
              <label className="event-modal__field">
                <span>Event time</span>

                <div className="event-modal__input-with-icon">
                  <input
                    type="time"
                    value={values.time}
                    onChange={(event) => updateField('time', event.target.value)}
                    aria-invalid={Boolean(errors.time)}
                    aria-describedby={errors.time ? 'event-time-error' : undefined}
                  />
                </div>

                {errors.time && (
                  <small id="event-time-error" className="event-modal__error">
                    {errors.time}
                  </small>
                )}
              </label>
            )}

            <label className="event-modal__field">
              <span>Notes</span>

              <input
                type="text"
                value={values.notes}
                onChange={(event) => updateField('notes', event.target.value)}
                aria-invalid={Boolean(errors.notes)}
                aria-describedby={errors.notes ? 'event-notes-error' : undefined}
              />

              {errors.notes && (
                <small id="event-notes-error" className="event-modal__error">
                  {errors.notes}
                </small>
              )}
            </label>

            <fieldset className="event-modal__colors">
              <legend>Event color</legend>

              <div className="event-modal__swatches">
                {EVENT_COLORS.map((color) => (
                  <label
                    className="event-modal__swatch"
                    style={{ '--event-color': color.value } as CSSProperties}
                    key={color.value}
                  >
                    <input
                      type="radio"
                      name="event-color"
                      value={color.value}
                      checked={values.color === color.value}
                      onChange={(event) =>
                        updateField('color', event.target.value)
                      }
                      aria-invalid={Boolean(errors.color)}
                    />

                    <span>{color.label}</span>
                  </label>
                ))}
              </div>

              {errors.color && (
                <small className="event-modal__error">{errors.color}</small>
              )}
            </fieldset>
          </div>

          <div className="event-modal__footer">
            <button
              className="event-modal__footer-button event-modal__footer-button--danger"
              type="button"
              onClick={handleCancelClick}
            >
              {cancelLabel}
            </button>

            <button className="event-modal__footer-button" type="submit">
              {submitLabel}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
