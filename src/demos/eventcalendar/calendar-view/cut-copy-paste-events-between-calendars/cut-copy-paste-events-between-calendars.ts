import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  MbscCalendarEvent,
  MbscEventcalendarOptions,
  MbscModule,
  MbscSelectOptions,
  Notifications,
  setOptions /* localeImport */,
} from '@mobiscroll/angular';
import { dyndatetime } from '../../../../app/app.util';

setOptions({
  // theme,
  // locale
});

interface EventChange {
  source: string;
  removed: MbscCalendarEvent[];
  target: string;
  added: MbscCalendarEvent[];
}

const today = new Date();
const menuData = [
  { text: 'Copy', value: 'c' },
  { text: 'Cut', value: 'x' },
  { text: 'Paste', value: 'v' },
  { text: 'Delete', value: 'delete' },
];
const disabledMenu = [
  { text: 'Copy', value: 'c', disabled: true },
  { text: 'Cut', value: 'x', disabled: true },
  { text: 'Paste', value: 'v' },
  { text: 'Delete', value: 'delete', disabled: true },
];

@Component({
  selector: 'app-eventcalendar-cut-copy-paste-events-between-calendars',
  styleUrl: './cut-copy-paste-events-between-calendars.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './cut-copy-paste-events-between-calendars.html',
  providers: [Notifications],
  standalone: true,
  imports: [CommonModule, FormsModule, MbscModule],
})
export class AppComponent {
  constructor(
    private notify: Notifications,
    private cdr: ChangeDetectorRef,
  ) {}

  @ViewChild('menu', { static: false })
  menu!: any;

  @ViewChild('dummy', { static: false })
  dummy!: any;

  firstEvents: MbscCalendarEvent[] = [
    {
      start: dyndatetime('y,m,2,9'),
      end: dyndatetime('y,m,6,18'),
      title: 'Business of Software Conference',
      color: '#ff6d42',
    },
    {
      start: dyndatetime('y,m,10,7'),
      end: dyndatetime('y,m,10,8'),
      title: 'Green box to post office',
      color: '#6e7f29',
    },
    {
      start: dyndatetime('y,m,15,9,30'),
      end: dyndatetime('y,m,15,10,30'),
      title: 'Product team mtg.',
      color: '#f67944',
    },
    {
      start: dyndatetime('y,m,23,11,0'),
      end: dyndatetime('y,m,23,11,45'),
      title: 'Stakeholder mtg.',
      color: '#a144f6',
    },
    {
      start: dyndatetime('y,m,28,13,0'),
      end: dyndatetime('y,m,28,13,45'),
      title: "Lunch @ Butcher's",
      color: '#00aabb',
    },
  ];
  secondEvents: MbscCalendarEvent[] = [
    {
      start: dyndatetime('y,m,4,8,45'),
      end: dyndatetime('y,m,4,10'),
      title: 'Quick mtg. with Martin',
      color: '#de3d83',
    },
    {
      start: dyndatetime('y,m,8,15,0'),
      end: dyndatetime('y,m,8,16,0'),
      title: 'General orientation',
      color: '#a71111',
    },
    {
      start: dyndatetime('y,m,10,13'),
      end: dyndatetime('y,m,14,21'),
      title: 'Friends binge marathon',
      color: '#7bde83',
    },
    {
      start: dyndatetime('y,m,23,8'),
      end: dyndatetime('y,m,27,9'),
      title: 'Product team mtg.',
      color: '#913aa7',
    },
  ];
  menuData = menuData;
  selectValue: any;
  menuAnchor: any;
  activeCalendar = 'first';
  cutCalendar = 'first';
  toDate: any = today;
  firstToDate: Date | undefined = today;
  secondToDate: Date | undefined = today;
  originDate: any = today;
  menuOpen = false;
  firstSelectedEvents: MbscCalendarEvent[] = [];
  secondSelectedEvents: MbscCalendarEvent[] = [];
  selectedEvents: MbscCalendarEvent[] = [];
  action: string | undefined;
  changes: EventChange[] = [];

  calendarSettings: MbscEventcalendarOptions = {
    clickToCreate: true,
    dragToCreate: true,
    dragToMove: true,
    dragToResize: true,
    selectMultipleEvents: true,
    view: {
      calendar: {
        labels: 'all',
      },
    },
    onPageLoading: (args) => {
      if (this.activeCalendar === 'first') {
        this.firstToDate = args.month;
      } else {
        this.secondToDate = args.month;
      }
      this.toDate = args.month;
    },
    onCellRightClick: (args) => {
      if (!this.menuOpen) {
        args.domEvent.preventDefault();
        this.menuData = disabledMenu;
        this.menuAnchor = args.domEvent.target;
        setTimeout(() => {
          this.menu.open();
        });
      }
    },
    onEventRightClick: (args) => {
      if (!this.getActiveSelectedEvents().some((event) => event.id === args.event.id)) {
        if (this.activeCalendar === 'first') {
          this.firstSelectedEvents = [args.event];
        } else {
          this.secondSelectedEvents = [args.event];
        }
      }
      args.domEvent.preventDefault();
      this.menuData = menuData;
      this.menuAnchor = args.domEvent.target;
      setTimeout(() => {
        this.menu.open();
      });
      this.menuOpen = true;
    },
    onEventDragEnd: () => {
      // Keep the focus in the demo, also after a drop that changes nothing
      this.dummy.nativeElement.focus({ preventScroll: true });
    },
    onEventCreated: (args) => {
      setTimeout(() => {
        this.updateEvents(this.activeCalendar, (events) => [...events, args.event]);
        this.addChange({ source: this.activeCalendar, removed: [], target: this.activeCalendar, added: [args.event] });
        this.cdr.markForCheck();
      });
    },
    onEventUpdated: (args) => {
      this.addChange({
        source: this.activeCalendar,
        removed: args.eventItems.map((item) => item.oldEvent),
        target: this.activeCalendar,
        added: args.eventItems.map((item) => item.event),
      });
    },
    onEventDeleted: (args) => {
      this.removeEvents(args.events!);
      this.cdr.markForCheck();
    },
  };

  updateEvents(calendar: string, update: (events: MbscCalendarEvent[]) => MbscCalendarEvent[]) {
    if (calendar === 'first') {
      this.firstEvents = update(this.firstEvents);
    } else {
      this.secondEvents = update(this.secondEvents);
    }
  }

  monthDiff(d1: Date, d2: Date) {
    return d2.getMonth() - d1.getMonth() + 12 * (d2.getFullYear() - d1.getFullYear());
  }

  pasteEvents() {
    const isCut = this.action === 'cut';
    const source = this.cutCalendar;
    const target = this.activeCalendar;
    const selected = this.selectedEvents;
    const isSelected = (ev: MbscCalendarEvent) => selected.some((event) => event.id === ev.id);
    // A cut event can only be pasted while it is still in its calendar
    const events = isCut ? (source === 'first' ? this.firstEvents : this.secondEvents).filter(isSelected) : selected;
    if (events.length > 0) {
      const pasted = events.map((event: any) => {
        const newEvent = Object.assign({}, event);
        const startDate: any = new Date(event.start);
        const endDate: any = new Date(event.end);
        const diff = Math.abs(endDate - startDate);
        const day = startDate.getDate();

        startDate.setMonth(startDate.getMonth() - this.monthDiff(this.toDate, this.originDate));
        // Use the last day of the month, if it has no such day
        if (startDate.getDate() !== day) {
          startDate.setDate(0);
        }

        newEvent.start = startDate;
        newEvent.end = new Date(startDate.getTime() + diff);

        delete newEvent.id;

        return newEvent;
      });
      const message = 'Event' + (pasted.length === 1 ? '' : 's') + ' pasted';
      const change = { source, removed: isCut ? events : [], target, added: pasted };

      this.updateEvents(target, (prevEvents) => [...prevEvents, ...pasted]);
      this.addChange(change);

      if (isCut) {
        this.updateEvents(source, (prevEvents) => prevEvents.filter((ev) => !isSelected(ev)));
        this.selectedEvents = [];
        this.offerUndo(message, change);
      } else {
        this.notify.toast({ message });
      }
    }
  }

  // The selected events that are still in the calendar
  getActiveSelectedEvents() {
    const isFirst = this.activeCalendar === 'first';
    const events = isFirst ? this.firstEvents : this.secondEvents;
    const selected = isFirst ? this.firstSelectedEvents : this.secondSelectedEvents;
    return events.filter((ev) => selected.some((event) => event.id === ev.id));
  }

  removeEvents(deleted: MbscCalendarEvent[]) {
    const calendar = this.activeCalendar;
    const isDeleted = (ev: MbscCalendarEvent) => deleted.some((event) => event.id === ev.id);
    const removed = (calendar === 'first' ? this.firstEvents : this.secondEvents).filter(isDeleted);
    if (removed.length > 0) {
      const change = { source: calendar, removed, target: calendar, added: [] };
      this.updateEvents(calendar, (events) => events.filter((ev) => !isDeleted(ev)));
      this.addChange(change);
      this.offerUndo('Event' + (removed.length === 1 ? '' : 's') + ' deleted', change);
    }
  }

  offerUndo(message: string, change: EventChange) {
    this.notify.snackbar({
      button: {
        action: () => {
          this.undoChange(change);
        },
        text: 'Undo',
      },
      duration: 3000,
      message,
    });
  }

  activateAction(type: string) {
    if (this.selectedEvents.length > 0) {
      const act = type == 'copy' ? ' copied' : ' cut';
      this.originDate = this.toDate;
      this.notify.toast({
        message: 'Event' + (this.selectedEvents.length === 1 ? '' : 's') + act,
      });
    }
  }

  copyEvents() {
    const events = this.getActiveSelectedEvents();
    if (events.length > 0) {
      this.action = 'copy';
      // Keep copies, a later move changes the events themselves
      this.selectedEvents = events.map((event) => ({ ...event }));
      this.activateAction('copy');
    }
  }

  cutEvents() {
    const events = this.getActiveSelectedEvents();
    if (events.length > 0) {
      this.action = 'cut';
      this.selectedEvents = events;
      this.cutCalendar = this.activeCalendar;
      this.activateAction('cut');
    }
  }

  // Remember a change for Undo, and keep the focus in the demo for the next shortcut
  addChange(change: EventChange) {
    this.changes.push(change);
    this.dummy.nativeElement.focus({ preventScroll: true });
  }

  // Undo the last change, or the one that the snackbar is about
  undoChange(change: EventChange) {
    const index = this.changes.indexOf(change);
    this.dummy.nativeElement.focus({ preventScroll: true });
    if (index !== -1) {
      const { source, removed, target, added } = change;
      const isOther = (ev: MbscCalendarEvent) => !added.some((event) => event.id === ev.id);
      this.updateEvents(target, (events) => events.filter(isOther));
      this.updateEvents(source, (events) => [...events, ...removed]);
      // The added events are gone, forget what happened to them since
      const later = this.changes.slice(index + 1).filter((ch) => {
        ch.removed = ch.removed.filter(isOther);
        ch.added = ch.added.filter(isOther);
        return ch.removed.length + ch.added.length > 0;
      });
      this.changes = [...this.changes.slice(0, index), ...later];
      this.firstSelectedEvents = [];
      this.secondSelectedEvents = [];
      this.notify.toast({
        message: 'Event' + ((added.length || removed.length) === 1 ? '' : 's') + ' reverted',
      });
      this.cdr.markForCheck();
    }
  }

  detectAction(key: string) {
    switch (key) {
      case 'delete': // Delete
        this.removeEvents(this.getActiveSelectedEvents());
        break;
      case 'c': // Copy
        this.copyEvents();
        break;
      case 'x': // Cut
        this.cutEvents();
        break;
      case 'z': // Undo
        this.undoChange(this.changes[this.changes.length - 1]);
        break;
      case 'v': // Paste
        this.pasteEvents();
        break;
    }
  }

  menuSettings: MbscSelectOptions = {
    touchUi: false,
    showInput: false,
    display: 'anchored',
    focusTrap: false,
    buttons: [],
    onChange: (args: any) => {
      this.detectAction(args.value);
    },
    onClose: () => {
      this.menuOpen = false;
      // Clear selection
      setTimeout(() => {
        this.selectValue = null;
        this.cdr.markForCheck();
      });
    },
  };

  switchCalendar(ev: any) {
    if (ev.target.value === 'first') {
      this.toDate = this.firstToDate;
      this.secondSelectedEvents = [];
    } else {
      this.toDate = this.secondToDate;
      this.firstSelectedEvents = [];
    }
  }

  onKeydown(ev: any) {
    if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey) {
      this.detectAction(ev.key);
    }
    if (ev.key === 'Delete') {
      this.detectAction('delete');
    }
  }
}
