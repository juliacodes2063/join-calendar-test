import type { ToolbarProps, View } from 'react-big-calendar'
import type { CalendarEvent } from '../../types/event'
import './CalendarToolbar.scss'

const views: Array<{ label: string; value: View; isDisabled?: boolean }> = [
  { label: 'month', value: 'month' },
  { label: 'week', value: 'week' },
  { label: 'day', value: 'day' },
  { label: 'agenda', value: 'agenda', isDisabled: true },
]

export const CalendarToolbar = ({
  label,
  onNavigate,
  onView,
  view,
}: ToolbarProps<CalendarEvent>) => {
  return (
    <div className="calendar-toolbar">
      <div className="calendar-toolbar__left">
        <p className="calendar-toolbar__title">Calendar View</p>
        <div className="calendar-toolbar__navigation">
          <button type="button" onClick={() => onNavigate('TODAY')}>
            Today
          </button>
          <button type="button" onClick={() => onNavigate('PREV')}>
            Back
          </button>
          <button type="button" onClick={() => onNavigate('NEXT')}>
            Next
          </button>
        </div>
      </div>

      <h2 className="calendar-toolbar__label">{label}</h2>

      <div className="calendar-toolbar__views">
        {views.map(({ label, value, isDisabled }) => (
          <button
            className={value === view ? 'is-active' : undefined}
            type="button"
            key={value}
            disabled={isDisabled}
            onClick={() => onView(value)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}
