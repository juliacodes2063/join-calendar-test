import type { SyntheticEvent } from 'react'
import type { SlotInfo } from 'react-big-calendar'
import type { CalendarEvent, EventFormValues } from '../types/event'
import { formatDateInputValue, formatTimeInputValue } from './dateUtils'

export type ModalAnchorPosition = {
  x: number
  y: number
}

export const getDateStart = (dateValue: string) => {
  const [year, month, day] = dateValue.split('-').map(Number)

  return new Date(year, month - 1, day)
}

export const getTodayStart = () => {
  const today = new Date()

  return new Date(today.getFullYear(), today.getMonth(), today.getDate())
}

export const isPastEventStart = (date: Date, allDay?: boolean) => {
  return date < (allDay ? getTodayStart() : new Date())
}

export const getFormValuesFromDate = (
  date: Date,
  allDay = false,
): EventFormValues => ({
  title: '',
  date: formatDateInputValue(date),
  time: allDay ? '' : formatTimeInputValue(date),
  color: '#2563eb',
  notes: '',
  allDay,
})

export const getFormValuesFromEvent = (
  event: CalendarEvent,
): EventFormValues => ({
  title: event.title,
  date: formatDateInputValue(event.start),
  time: event.allDay ? '' : formatTimeInputValue(event.start),
  color: event.color,
  notes: event.notes,
  allDay: event.allDay,
})

export const getSlotAnchorPosition = (
  slotInfo: SlotInfo,
): ModalAnchorPosition => {
  if (slotInfo.bounds) {
    return {
      x: (slotInfo.bounds.left + slotInfo.bounds.right) / 2,
      y: slotInfo.bounds.bottom,
    }
  }

  if (slotInfo.box) {
    return {
      x: slotInfo.box.clientX,
      y: slotInfo.box.clientY,
    }
  }

  return {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  }
}

export const getEventAnchorPosition = (
  event: SyntheticEvent<HTMLElement>,
): ModalAnchorPosition => {
  const rect = event.currentTarget.getBoundingClientRect()

  return {
    x: rect.left + rect.width / 2,
    y: rect.bottom,
  }
}
