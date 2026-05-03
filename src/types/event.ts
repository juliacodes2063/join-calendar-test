export const EVENT_TITLE_MAX_LENGTH = 30

export type EventColor = {
  label: string
  value: string
}

export type CalendarEvent = {
  id: string
  title: string
  start: Date
  end: Date
  color: string
  notes: string
  allDay?: boolean
}

export type NewCalendarEvent = Omit<CalendarEvent, 'id'>

export type EventFormValues = {
  title: string
  date: string
  time: string
  color: string
  notes: string
  allDay?: boolean
}
