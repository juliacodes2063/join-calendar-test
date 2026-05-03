import { useEffect, useMemo, useState } from 'react'
import { EVENT_COLORS } from '../constants/eventColors'
import type { CalendarEvent, NewCalendarEvent } from '../types/event'
import { createDateTime } from '../utils/dateUtils'

const eventsStorageKey = 'calendar-events'

const initialEvents: CalendarEvent[] = [
  {
    id: '1',
    title: 'Design review',
    start: createDateTime(2026, 4, 4, 10, 0),
    end: createDateTime(2026, 4, 4, 11, 0),
    color: EVENT_COLORS[0].value,
    notes: 'Review calendar interface details',
  },
  {
    id: '2',
    title: 'Planning session',
    start: createDateTime(2026, 4, 5, 13, 30),
    end: createDateTime(2026, 4, 5, 14, 30),
    color: EVENT_COLORS[1].value,
    notes: 'Prepare agenda and next steps',
  },
  {
    id: '3',
    title: 'Client sync',
    start: createDateTime(2026, 4, 5, 14, 30),
    end: createDateTime(2026, 4, 5, 15, 0),
    color: EVENT_COLORS[3].value,
    notes: 'Sync with client on delivery risks',
  },
]

type StoredCalendarEvent = Omit<CalendarEvent, 'start' | 'end'> & {
  start: string
  end: string
}

const isStoredCalendarEvent = (event: unknown): event is StoredCalendarEvent => {
  if (!event || typeof event !== 'object') {
    return false
  }

  const candidate = event as Partial<StoredCalendarEvent>

  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.start === 'string' &&
    typeof candidate.end === 'string' &&
    typeof candidate.color === 'string' &&
    typeof candidate.notes === 'string' &&
    (candidate.allDay === undefined || typeof candidate.allDay === 'boolean')
  )
}

const parseStoredEvent = (event: StoredCalendarEvent): CalendarEvent | null => {
  const start = new Date(event.start)
  const end = new Date(event.end)

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return null
  }

  return {
    ...event,
    start,
    end,
  }
}

const getInitialEvents = () => {
  const storedEvents = window.localStorage.getItem(eventsStorageKey)

  if (!storedEvents) {
    return initialEvents
  }

  try {
    const parsedEvents: unknown = JSON.parse(storedEvents)

    if (!Array.isArray(parsedEvents)) {
      return initialEvents
    }

    const restoredEvents = parsedEvents
      .filter(isStoredCalendarEvent)
      .map(parseStoredEvent)
      .filter((event): event is CalendarEvent => event !== null)

    return restoredEvents.length > 0 ? restoredEvents : initialEvents
  } catch {
    return initialEvents
  }
}

export const useEvents = () => {
  const [events, setEvents] = useState<CalendarEvent[]>(getInitialEvents)

  useEffect(() => {
    window.localStorage.setItem(eventsStorageKey, JSON.stringify(events))
  }, [events])

  const sortedEvents = useMemo(
    () =>
      [...events].sort(
        (firstEvent, secondEvent) =>
          firstEvent.start.getTime() - secondEvent.start.getTime() ||
          firstEvent.end.getTime() - secondEvent.end.getTime(),
      ),
    [events],
  )

  const addEvent = (event: NewCalendarEvent) => {
    setEvents((currentEvents) => [
      ...currentEvents,
      {
        ...event,
        id: crypto.randomUUID(),
      },
    ])
  }

  const updateEvent = (eventId: string, event: NewCalendarEvent) => {
    setEvents((currentEvents) =>
      currentEvents.map((currentEvent) =>
        currentEvent.id === eventId ? { ...event, id: eventId } : currentEvent,
      ),
    )
  }

  const deleteEvent = (eventId: string) => {
    setEvents((currentEvents) =>
      currentEvents.filter((event) => event.id !== eventId),
    )
  }

  return {
    events: sortedEvents,
    addEvent,
    updateEvent,
    deleteEvent,
  }
}
