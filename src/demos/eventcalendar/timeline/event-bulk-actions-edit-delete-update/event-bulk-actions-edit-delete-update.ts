import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  formatDate,
  MbscCalendarEvent,
  MbscEventcalendar,
  MbscEventcalendarOptions,
  MbscModule,
  MbscSelect,
  MbscSelectOptions,
  Notifications,
  setOptions /* localeImport */,
} from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-timeline-event-bulk-actions-edit-delete-update',
  styleUrl: './event-bulk-actions-edit-delete-update.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './event-bulk-actions-edit-delete-update.html',
  providers: [Notifications],
  standalone: true,
  imports: [FormsModule, MbscModule],
})
export class AppComponent implements OnInit {
  constructor(
    private http: HttpClient,
    private notify: Notifications,
    private cdr: ChangeDetectorRef,
  ) {}

  @ViewChild('calendar', { static: false })
  calendar!: MbscEventcalendar;

  @ViewChild('menu', { static: false })
  menu!: MbscSelect;

  myEvents: MbscCalendarEvent[] = [];

  mySelectedEvents: MbscCalendarEvent[] = [];
  selectedEvent?: MbscCalendarEvent;
  eventTitles: string[] = [];
  selectValue: string | null = null;
  firstDay!: Date;
  lastDay!: Date;
  menuAnchor!: HTMLElement;
  confirmOpen = false;

  getSelectedEventTitles(events: MbscCalendarEvent[]) {
    let titles: string[] = [];
    for (const event of events) {
      titles = [...titles, event.title!];
    }
    return titles;
  }

  refreshSelectedEvents(events: MbscCalendarEvent[]) {
    this.mySelectedEvents = events;
    this.eventTitles = this.getSelectedEventTitles(events);
  }

  updateSelectedEvents() {
    const events = this.selectedEvent ? [this.selectedEvent] : this.mySelectedEvents;
    if (events.length === 0) {
      return;
    }
    const updatedEvents = [...this.myEvents];
    for (const event of events) {
      const index = updatedEvents.findIndex((x) => x.id === event.id);
      if (index === -1) {
        continue;
      }
      // Start from the event in the list, not from the selected one
      const updatedEvent = { ...updatedEvents[index] };
      // Handle recurring event occurrence
      if (event.recurring) {
        // Create a new event, with updated color and id
        const newEvent: MbscCalendarEvent = {
          ...event,
          color: 'orange',
          id: event.id + '_' + formatDate('YYYY-MM-DD', event.start as Date),
          recurring: undefined,
        };
        updatedEvents.push(newEvent);
        // Update the original event with a recurring exception
        updatedEvent.recurringException = [...((updatedEvent.recurringException as Date[]) || []), event.start as Date];
      } else {
        // Update the event color
        updatedEvent.color = 'orange';
      }
      updatedEvents.splice(index, 1, updatedEvent);
    }
    this.myEvents = updatedEvents;
    this.refreshSelectedEvents([]);
    this.notify.toast({
      message: "All selected events' color changed to orange",
    });
  }

  deleteSelectedEvents() {
    const events = this.selectedEvent ? [this.selectedEvent] : this.mySelectedEvents;
    if (events.length === 0) {
      return;
    }
    this.confirmOpen = true;
    this.notify.confirm({
      title: 'Are you sure you want to delete the following events?',
      message: events.map((e) => e.title).join(', '),
      okText: 'Delete',
      onClose: (result) => {
        if (result) {
          const updatedEvents = [...this.myEvents];
          for (const event of events) {
            const index = updatedEvents.findIndex((x) => x.id === event.id);
            if (index === -1) {
              continue;
            }
            // Handle recurring event occurrence
            if (event.recurring) {
              // Update the original event with a recurring exception
              const updatedEvent = { ...updatedEvents[index] };
              updatedEvent.recurringException = [...((updatedEvent.recurringException as Date[]) || []), event.start as Date];
              updatedEvents.splice(index, 1, updatedEvent);
            } else {
              // Remove the event
              updatedEvents.splice(index, 1);
            }
          }
          this.myEvents = updatedEvents;
          this.refreshSelectedEvents([]);
          this.notify.toast({
            message: 'Deleted',
          });
        }
        this.confirmOpen = false;
        this.cdr.markForCheck();
      },
    });
  }

  calendarOptions: MbscEventcalendarOptions = {
    // drag,
    selectMultipleEvents: true,
    view: {
      timeline: {
        type: 'week',
      },
    },
    resources: [
      {
        id: 1,
        name: 'Ryan',
        color: '#fdf500',
      },
      {
        id: 2,
        name: 'Kate',
        color: '#ff4600',
      },
      {
        id: 3,
        name: 'John',
        color: '#ff0101',
      },
      {
        id: 4,
        name: 'Mark',
        color: '#239a21',
      },
      {
        id: 5,
        name: 'Sharon',
        color: '#8f1ed6',
      },
      {
        id: 6,
        name: 'Ashley',
        color: '#01adff',
      },
    ],
    onEventUpdate: (args) => {
      if (args.isDelete) {
        if (!this.confirmOpen) {
          this.deleteSelectedEvents();
        }
        return false;
      }
      return true;
    },
    onEventCreated: (args) => {
      setTimeout(() => {
        this.myEvents = [...this.myEvents, ...args.eventItems.map((item) => item.event)];
        this.cdr.markForCheck();
      });
    },
    onEventDelete: () => {
      if (!this.confirmOpen) {
        this.deleteSelectedEvents();
      }
      return false;
    },
    onPageLoading: (args) => {
      setTimeout(() => {
        this.firstDay = args.firstDay;
        this.lastDay = args.lastDay;
      });
    },
    onSelectedEventsChange: (args) => {
      this.refreshSelectedEvents(args.events);
    },
    onEventRightClick: (args) => {
      args.domEvent.preventDefault();
      // The days of a repeating event have the same id
      const isSelected = this.mySelectedEvents.some(
        (e) => e.id === args.event.id && +new Date(e.start as Date) === +new Date(args.event.start as Date),
      );
      // The menu acts on the selected events, or on this event if it is not one of them
      this.selectedEvent = isSelected ? undefined : args.event;
      this.menuAnchor = args.domEvent.target;
      setTimeout(() => {
        this.menu.open();
      });
      this.cdr.markForCheck();
    },
  };

  menuOptions: MbscSelectOptions = {
    touchUi: false,
    display: 'anchored',
    buttons: [],
    data: [
      { value: 'update', text: 'Update' },
      { value: 'delete', text: 'Delete' },
    ],
    onChange: (args) => {
      if (args.value === 'update') {
        this.updateSelectedEvents();
      } else if (args.value === 'delete') {
        this.deleteSelectedEvents();
      }
    },
    onClose: () => {
      this.selectedEvent = undefined;
      setTimeout(() => {
        // Clear selection
        this.selectValue = null;
        this.cdr.markForCheck();
      });
    },
  };

  selectAllEvents() {
    this.refreshSelectedEvents(this.calendar.getEvents(this.firstDay, this.lastDay));
    this.notify.toast({
      message: 'All events selected from view',
    });
  }

  resetSelection() {
    this.refreshSelectedEvents([]);
    this.notify.toast({
      message: 'Selection cleared',
    });
  }

  onKeyDown(ev: any) {
    if (!this.confirmOpen && (ev.keyCode === 8 || ev.keyCode === 46)) {
      this.deleteSelectedEvents();
    }
  }

  ngOnInit(): void {
    this.http.get<MbscCalendarEvent[]>('https://node.mobiscroll.com/trial/timeline-events/').subscribe((resp) => {
      this.myEvents = resp;
      this.cdr.markForCheck();
    });
  }
}
