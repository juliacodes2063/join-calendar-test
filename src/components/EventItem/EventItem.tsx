import type { EventProps } from 'react-big-calendar'
import type { CalendarEvent } from '../../types/event'
import './EventItem.scss'

export const EventItem = ({ event }: EventProps<CalendarEvent>) => {
  return <span className="event-item">{event.title}</span>
}
