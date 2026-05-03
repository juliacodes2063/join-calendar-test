import { format, getDay, parse, startOfWeek } from 'date-fns'
import { enUS } from 'date-fns/locale/en-US'
import { dateFnsLocalizer } from 'react-big-calendar'

export const locales = {
  'en-US': enUS,
}

export const calendarLocalizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
})

export const createDateTime = (
  year: number,
  monthIndex: number,
  day: number,
  hours: number,
  minutes = 0,
) => new Date(year, monthIndex, day, hours, minutes)

export const formatDateInputValue = (date: Date) => format(date, 'yyyy-MM-dd')

export const formatTimeInputValue = (date: Date) => format(date, 'HH:mm')

export const mergeDateAndTime = (dateValue: string, timeValue: string) => {
  const [year, month, day] = dateValue.split('-').map(Number)
  const [hours, minutes] = timeValue.split(':').map(Number)

  return new Date(year, month - 1, day, hours, minutes)
}

export const addMinutes = (date: Date, minutes: number) =>
  new Date(date.getTime() + minutes * 60_000)
