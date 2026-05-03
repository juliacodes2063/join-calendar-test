import {
  type CSSProperties,
  type SyntheticEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  addDays,
  differenceInCalendarDays,
  isSameDay,
  startOfWeek,
} from "date-fns";
import {
  Calendar,
  type EventPropGetter,
  type SlotInfo,
  type SlotPropGetter,
  type View,
} from "react-big-calendar";
import dragAndDropModule, {
  type EventInteractionArgs,
} from "react-big-calendar/lib/addons/dragAndDrop";

import { CalendarToolbar } from "../CalendarToolbar/CalendarToolbar";
import { EventItem } from "../EventItem/EventItem";
import { EventModal } from "../EventModal/EventModal";
import { useEvents } from "../../hooks/useEvents";
import type { CalendarEvent, EventFormValues } from "../../types/event";
import {
  addMinutes,
  calendarLocalizer,
  mergeDateAndTime,
} from "../../utils/dateUtils";
import {
  getDateStart,
  getEventAnchorPosition,
  getFormValuesFromDate,
  getFormValuesFromEvent,
  getSlotAnchorPosition,
  isPastEventStart,
  type ModalAnchorPosition,
} from "../../utils/calendarHelpers";
import "./CalendarPage.scss";
import "./CalendarOverrides.scss";

type WithDragAndDrop =
  typeof import("react-big-calendar/lib/addons/dragAndDrop").default;

type DragAndDropModule = WithDragAndDrop | { default: WithDragAndDrop };

const getWithDragAndDrop = (module: DragAndDropModule): WithDragAndDrop => {
  return typeof module === "function" ? module : module.default;
};

const withDragAndDrop = getWithDragAndDrop(
  dragAndDropModule as DragAndDropModule,
);

const DragAndDropCalendar = withDragAndDrop<CalendarEvent>(Calendar);

const calendarFormats = {
  dateFormat: "d",
  dayFormat: "EEE dd/MM",
};

const timeSlotHeight = 62;
const timeSlotStepMinutes = 120;

const TimeGutterHeader = () => (
  <div className="time-gutter-header">
    <div className="time-gutter-header__day" />
    <div className="time-gutter-header__all-day">all day</div>
  </div>
);

const minTime = new Date(1970, 0, 1, 0, 0);
const maxTime = new Date(1970, 0, 1, 23, 59, 59);
const defaultEventDurationMinutes = 60;

type ModalState =
  | {
      mode: "create";
      event?: undefined;
      values: EventFormValues;
      anchorPosition: ModalAnchorPosition;
    }
  | {
      mode: "edit";
      event: CalendarEvent;
      values: EventFormValues;
      anchorPosition: ModalAnchorPosition;
    };

export const CalendarPage = () => {
  const { events, addEvent, updateEvent, deleteEvent } = useEvents();

  const calendarCardRef = useRef<HTMLElement>(null);

  const [currentTime, setCurrentTime] = useState(() => new Date());
  const [calendarDate, setCalendarDate] = useState(() => new Date());
  const [calendarView, setCalendarView] = useState<View>("month");
  const [modalState, setModalState] = useState<ModalState | null>(null);

  const currentSlotHour = currentTime.getHours() - (currentTime.getHours() % 2);

  const currentTimeTop =
    ((currentTime.getHours() * 60 + currentTime.getMinutes()) /
      timeSlotStepMinutes) *
    timeSlotHeight;

  const weekStart = startOfWeek(calendarDate);
  const nextWeekStart = addDays(weekStart, 7);

  const shouldShowCurrentTime =
    calendarView === "day"
      ? isSameDay(calendarDate, currentTime)
      : calendarView === "week" &&
        currentTime >= weekStart &&
        currentTime < nextWeekStart;

  const calendarCardClassName = `calendar-card calendar-card--view-${calendarView}${
    shouldShowCurrentTime ? " calendar-card--show-current-time" : ""
  }`;

  const calendarCardStyle = {
    "--current-time-top": `${currentTimeTop}px`,
    "--calendar-time-slot-height": `${timeSlotHeight}px`,
  } as CSSProperties;

  const isModalOpen = Boolean(modalState);
  const selectedEventId =
    modalState?.mode === "edit" ? modalState.event.id : null;

  const eventPropGetter: EventPropGetter<CalendarEvent> = (event) => ({
    className:
      selectedEventId === event.id ? "calendar-event--selected" : undefined,
    style: {
      "--calendar-event-color": event.color,
      backgroundColor: selectedEventId === event.id ? "#ffffff" : event.color,
      borderColor: event.color,
    } as CSSProperties,
  });

  useEffect(() => {
    const timerId = window.setInterval(() => {
      setCurrentTime(new Date());
    }, 60_000);

    return () => window.clearInterval(timerId);
  }, []);

  const slotPropGetter: SlotPropGetter = (date) => {
    if (date.getHours() !== currentSlotHour || date.getMinutes() !== 0) {
      return {};
    }

    return {
      className: "rbc-current-hour-slot",
    };
  };

  const getAllDaySlotAnchorPosition = (date: Date): ModalAnchorPosition => {
    const calendarCard = calendarCardRef.current;

    if (!calendarCard) {
      return {
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
      };
    }

    const allDayCells = calendarCard.querySelectorAll<HTMLElement>(
      ".rbc-time-view .rbc-allday-cell .rbc-day-bg",
    );
    const dayIndex =
      calendarView === "day"
        ? 0
        : Math.min(
            Math.max(differenceInCalendarDays(date, weekStart), 0),
            allDayCells.length - 1,
          );
    const targetCell = allDayCells[dayIndex];

    if (targetCell) {
      const rect = targetCell.getBoundingClientRect();

      return {
        x: rect.left + rect.width / 2,
        y: rect.bottom,
      };
    }

    const headerContent = calendarCard.querySelector<HTMLElement>(
      ".rbc-time-header-content",
    );
    const rect = (headerContent ?? calendarCard).getBoundingClientRect();

    return {
      x: rect.left + rect.width / 2,
      y: rect.bottom,
    };
  };

  const openCreateModal = (
    date = calendarDate,
    anchorPosition: ModalAnchorPosition = {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    },
    allDay = false,
  ) => {
    const startDate =
      allDay || calendarView === "month"
        ? new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate(),
            currentTime.getHours(),
            currentTime.getMinutes(),
          )
        : date;

    setModalState({
      mode: "create",
      values: getFormValuesFromDate(startDate, allDay),
      anchorPosition,
    });
  };

  const openEditModal = (
    event: CalendarEvent,
    syntheticEvent: SyntheticEvent<HTMLElement>,
  ) => {
    setModalState({
      mode: "edit",
      event,
      values: getFormValuesFromEvent(event),
      anchorPosition: getEventAnchorPosition(syntheticEvent),
    });
  };

  const closeModal = () => {
    setModalState(null);
  };

  const handleModalSubmit = (values: EventFormValues) => {
    if (!modalState) {
      return;
    }

    const start = values.allDay
      ? getDateStart(values.date)
      : mergeDateAndTime(values.date, values.time);

    const durationMinutes =
      modalState.mode === "edit"
        ? Math.max(
            (modalState.event.end.getTime() -
              modalState.event.start.getTime()) /
              60_000,
            defaultEventDurationMinutes,
          )
        : values.allDay
        ? 24 * 60
        : defaultEventDurationMinutes;

    const eventPayload = {
      title: values.title,
      start,
      end: addMinutes(start, durationMinutes),
      color: values.color,
      notes: values.notes.trim(),
      allDay: values.allDay || undefined,
    };

    if (modalState.mode === "edit") {
      updateEvent(modalState.event.id, eventPayload);
    } else {
      addEvent(eventPayload);
    }

    closeModal();
  };

  const handleDeleteEvent = () => {
    if (modalState?.mode !== "edit") {
      return;
    }

    deleteEvent(modalState.event.id);
    closeModal();
  };

  const handleSelectSlot = (slotInfo: SlotInfo) => {
    const isAllDaySlot =
      calendarView !== "month" && !slotInfo.bounds && !slotInfo.box;

    openCreateModal(
      slotInfo.start,
      isAllDaySlot
        ? getAllDaySlotAnchorPosition(slotInfo.start)
        : getSlotAnchorPosition(slotInfo),
      isAllDaySlot,
    );
  };

  const handleDrillDown = (date: Date, view: View) => {
    setCalendarDate(date);
    setCalendarView(view);
  };

  const handleEventDrop = ({
    event,
    start,
    end,
    isAllDay,
  }: EventInteractionArgs<CalendarEvent>) => {
    const nextStart = new Date(start);
    const nextAllDay = isAllDay ?? event.allDay;

    if (isPastEventStart(nextStart, nextAllDay)) {
      return;
    }

    updateEvent(event.id, {
      title: event.title,
      start: nextStart,
      end: new Date(end),
      color: event.color,
      notes: event.notes,
      allDay: nextAllDay,
    });
  };

  const modalKey =
    modalState?.mode === "edit"
      ? `edit-${modalState.event.id}`
      : modalState
        ? `create-${modalState.values.date}-${modalState.values.time}-${modalState.values.allDay}-${modalState.anchorPosition.x}-${modalState.anchorPosition.y}`
        : undefined;

  return (
    <div className="calendar-page">
      <header className="calendar-page__header">
        <div>
          <p className="calendar-page__eyebrow">Event calendar</p>
          <h1>Calendar</h1>
        </div>
      </header>

      <section
        ref={calendarCardRef}
        className={calendarCardClassName}
        style={calendarCardStyle}
      >
        <DragAndDropCalendar
          localizer={calendarLocalizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          view={calendarView}
          date={calendarDate}
          onNavigate={setCalendarDate}
          onView={setCalendarView}
          onSelectSlot={handleSelectSlot}
          onSelectEvent={openEditModal}
          onDrillDown={handleDrillDown}
          onEventDrop={handleEventDrop}
          onEventResize={handleEventDrop}
          views={["month", "week", "day"]}
          formats={calendarFormats}
          min={minTime}
          max={maxTime}
          step={30}
          timeslots={4}
          components={{
            event: EventItem,
            toolbar: CalendarToolbar,
            timeGutterHeader: TimeGutterHeader,
          }}
          eventPropGetter={eventPropGetter}
          getNow={() => currentTime}
          slotPropGetter={slotPropGetter}
          selectable
          popup
          allDayMaxRows={2}
          resizable
          draggableAccessor={() => true}
        />
      </section>

      {modalState && (
        <EventModal
          key={modalKey}
          isOpen={isModalOpen}
          mode={modalState.mode}
          initialValues={modalState.values}
          anchorPosition={modalState.anchorPosition}
          onClose={closeModal}
          onDelete={modalState.mode === "edit" ? handleDeleteEvent : undefined}
          onSubmit={handleModalSubmit}
        />
      )}
    </div>
  );
};
