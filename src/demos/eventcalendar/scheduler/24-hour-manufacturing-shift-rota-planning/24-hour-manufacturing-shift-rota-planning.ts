import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, ViewEncapsulation } from '@angular/core';
import {
  MbscCalendarColor,
  MbscCalendarEvent,
  MbscCellHoverEvent,
  MbscEventcalendarOptions,
  MbscEventCreateEvent,
  MbscEventDeleteEvent,
  MbscEventDragEvent,
  MbscEventUpdateEvent,
  MbscModule,
  MbscNewEventData,
  MbscPageLoadingEvent,
  MbscResource,
  Notifications,
  setOptions /* localeImport */,
} from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

interface Shift {
  startHour: number;
  endHour: number;
  title: string;
  color: string;
  nextDay?: boolean;
}

@Component({
  selector: 'app-24-hour-manufacturing-shift-rota-planning',
  standalone: true,
  imports: [CommonModule, MbscModule],
  templateUrl: './24-hour-manufacturing-shift-rota-planning.html',
  styleUrls: ['./24-hour-manufacturing-shift-rota-planning.css'],
  providers: [Notifications],
  encapsulation: ViewEncapsulation.None,
})
export class AppComponent {
  constructor(
    private notify: Notifications,
    private cdr: ChangeDetectorRef,
  ) {}

  shifts: Record<string, Shift> = {
    morning: { startHour: 6, endHour: 14, title: 'Morning Shift', color: '#4a8c4d' },
    afternoon: { startHour: 14, endHour: 22, title: 'Afternoon Shift', color: '#f87c6b' },
    night: { startHour: 22, endHour: 6, nextDay: true, title: 'Night Shift', color: '#8567AD' },
  };

  draggedEventStart: Date | null = null;
  draggedEventEnd: Date | null = null;
  draggedEventResource: string | null = null;
  availableSlotOnHover: MbscCalendarColor | null = null;
  missingShiftColors: MbscCalendarColor[] = [];
  crewsWithoutShift: Record<string, boolean> = {};
  colors: MbscCalendarColor[] = [];
  myEvents: MbscCalendarEvent[] = [];
  generatedDays: Record<string, boolean> = {};
  firstDay: Date | null = null;
  lastDay: Date | null = null;

  // Crews working the morning, afternoon and night shift, rotating every 3 days
  crewRotations: string[][] = [
    ['A', 'B', 'C'],
    ['C', 'A', 'B'],
    ['B', 'C', 'A'],
  ];

  myResources: MbscResource[] = [
    { id: 'A', name: 'Crew A' },
    { id: 'B', name: 'Crew B' },
    { id: 'C', name: 'Crew C' },
  ];

  getShiftByHour(hour: number) {
    if (hour >= 6 && hour < 14) {
      return this.shifts['morning'];
    }
    if (hour >= 14 && hour < 22) {
      return this.shifts['afternoon'];
    }
    if (hour >= 22 || hour < 6) {
      return this.shifts['night'];
    }
    return this.shifts['afternoon'];
  }

  calculateStart(start: Date): Date {
    const d = new Date(start);
    const originalHour = d.getHours();
    const shift = this.getShiftByHour(originalHour);
    d.setHours(shift.startHour, 0, 0, 0);
    if (shift.startHour === 22 && originalHour < 6) {
      d.setDate(d.getDate() - 1);
    }
    return d;
  }

  calculateEnd(start: Date): Date {
    const d = new Date(start);
    const startHour = d.getHours();
    const shift = this.getShiftByHour(d.getHours());
    d.setHours(shift.endHour, 0, 0, 0);
    if (shift.nextDay && startHour === 22) {
      d.setDate(d.getDate() + 1);
    }
    return d;
  }

  getTitle(startHours: number): string {
    return this.getShiftByHour(startHours).title;
  }

  getColor(startHours: number): string {
    return this.getShiftByHour(startHours).color;
  }

  getAvailableSlots(resourceId: string, dayStart: Date): Record<string, boolean> {
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);
    dayEnd.setHours(6, 0, 0, 0);
    const dayEvents = this.myEvents.filter((e: MbscCalendarEvent) => {
      const eStart = new Date(e.start as Date);
      return eStart >= dayStart && eStart < dayEnd;
    });
    const slots: Record<string, boolean> = { morning: true, afternoon: true, night: true };
    dayEvents.forEach((e: MbscCalendarEvent) => {
      if (e.resource === resourceId) {
        slots['morning'] = slots['afternoon'] = slots['night'] = false;
      } else {
        const startHour = new Date(e.start as Date).getHours();
        if (startHour === 6) {
          slots['morning'] = false;
        } else if (startHour === 14) {
          slots['afternoon'] = false;
        } else if (startHour === 22) {
          slots['night'] = false;
        }
      }
    });
    return slots;
  }

  // Returns the midnight of the day column a time belongs to, since the columns run from 06:00 to 06:00
  getShiftDay(date: Date | string | number): Date {
    const day = new Date(date);
    if (day.getHours() < 6) {
      day.setDate(day.getDate() - 1);
    }
    day.setHours(0, 0, 0, 0);
    return day;
  }

  getMidnight(date: Date): Date {
    const day = new Date(date);
    day.setHours(0, 0, 0, 0);
    return day;
  }

  generateShifts(day: Date): MbscCalendarEvent[] {
    const dayNr = Math.floor(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 864e5);
    const crews = this.crewRotations[Math.floor(dayNr / 3) % 3];
    return ['morning', 'afternoon', 'night'].map((key, i) => {
      const start = new Date(day);
      start.setHours(this.shifts[key].startHour, 0, 0, 0);
      return {
        id: key + '-' + day.toISOString(),
        resource: crews[i],
        title: this.shifts[key].title,
        start: start,
        end: this.calculateEnd(start),
        color: this.shifts[key].color,
      };
    });
  }

  // Generates the sample shifts for the visible days that were not visited before
  loadShifts(firstDay: Date, lastDay: Date): void {
    const newShifts: MbscCalendarEvent[] = [];
    for (const day = new Date(firstDay); day < lastDay; day.setDate(day.getDate() + 1)) {
      const key = day.toISOString();
      if (!this.generatedDays[key]) {
        this.generatedDays[key] = true;
        newShifts.push(...this.generateShifts(day));
      }
    }
    if (newShifts.length) {
      this.myEvents = [...this.myEvents, ...newShifts];
    }
  }

  updateColors(): void {
    this.colors = this.availableSlotOnHover ? [...this.missingShiftColors, this.availableSlotOnHover] : this.missingShiftColors;
  }

  // Collects the crews without a shift on the visible days and highlights their columns in red
  updateMissingShifts(): void {
    const crewsWithoutShift: Record<string, boolean> = {};
    const missingShiftColors: MbscCalendarColor[] = [];
    if (this.firstDay && this.lastDay) {
      const covered: Record<string, boolean> = {};
      this.myEvents.forEach((event) => {
        covered[String(event.resource) + this.getShiftDay(event.start as Date).toISOString()] = true;
      });
      for (const day = new Date(this.firstDay); day < this.lastDay; day.setDate(day.getDate() + 1)) {
        for (const resource of this.myResources) {
          const key = resource.id + day.toISOString();
          if (!covered[key]) {
            const colorStart = new Date(day);
            colorStart.setHours(6, 0, 0, 0);
            const colorEnd = new Date(colorStart);
            colorEnd.setDate(colorEnd.getDate() + 1);
            crewsWithoutShift[key] = true;
            missingShiftColors.push({ start: colorStart, end: colorEnd, background: '#ffdbd280', resource: resource.id });
          }
        }
      }
    }
    this.crewsWithoutShift = crewsWithoutShift;
    this.missingShiftColors = missingShiftColors;
    this.updateColors();
  }

  myOptions: MbscEventcalendarOptions = {
    cssClass: 'mds-24-hour-manufacturing-calendar',
    dragToMove: true,
    dragToCreate: false,
    clickToCreate: 'single',
    dragToResize: false,
    dragTimeStep: 480,
    dragTimeStepBase: 'viewStart',
    eventDelete: true,
    eventOverlap: false,
    extendDefaultEvent: (args: MbscNewEventData): MbscCalendarEvent => {
      const start = new Date(args.start);
      const newStart = this.calculateStart(start);
      const newEnd = this.calculateEnd(start);
      const title = this.getTitle(newStart.getHours());
      const color = this.getColor(newStart.getHours());
      return {
        title: title,
        start: newStart,
        end: newEnd,
        color: color,
      };
    },
    onPageLoading: (args: MbscPageLoadingEvent) => {
      setTimeout(() => {
        this.firstDay = this.getMidnight(args.firstDay);
        this.lastDay = this.getMidnight(args.lastDay);
        this.loadShifts(this.firstDay, this.lastDay);
        this.updateMissingShifts();
        this.cdr.markForCheck();
      });
    },
    onCellHoverIn: (args: MbscCellHoverEvent) => {
      const shift = this.getShiftByHour(new Date(args.date).getHours());
      const dayStart = this.getShiftDay(args.date);
      dayStart.setHours(6, 0, 0, 0);
      const availableSlots = this.getAvailableSlots(String(args.resource.id), dayStart);
      const slotKey = Object.keys(availableSlots).find((key) => availableSlots[key] && this.shifts[key].startHour === shift.startHour);
      let slot: MbscCalendarColor | null = null;
      if (slotKey) {
        const startTime = new Date(dayStart);
        startTime.setHours(this.shifts[slotKey].startHour, 0, 0, 0);
        slot = {
          background: '#c1ffe180',
          cssClass: 'available-slot mbsc-font-icon mbsc-icon-plus',
          start: new Date(+startTime + 1),
          end: new Date(+startTime + 8 * 60 * 60 * 1000 - 1),
          resource: String(args.resource.id),
        };
      }
      if (slot || this.availableSlotOnHover) {
        this.availableSlotOnHover = slot;
        this.updateColors();
        this.cdr.markForCheck();
      }
    },
    onCellHoverOut: () => {
      if (this.availableSlotOnHover) {
        this.availableSlotOnHover = null;
        this.updateColors();
        this.cdr.markForCheck();
      }
    },
    onEventCreate: (args: MbscEventCreateEvent) => {
      const event = args.event as MbscCalendarEvent;
      const dayStart = new Date(event.start as Date);
      dayStart.setHours(6, 0, 0, 0);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);
      dayEnd.setHours(6, 0, 0, 0);
      const dayEvents = this.myEvents.filter((e: MbscCalendarEvent) => {
        const eStart = new Date(e.start as Date);
        return eStart >= dayStart && eStart < dayEnd;
      });
      const conflict = dayEvents.find(
        (ev: MbscCalendarEvent) => ev.resource === event.resource || +new Date(ev.start as Date) === +new Date(event.start as Date),
      );
      if (conflict) {
        this.notify.toast({ message: 'Already assigned' });
        return false;
      }
      this.availableSlotOnHover = null;
      this.myEvents = [...this.myEvents, { ...event, id: Date.now() }];
      this.updateMissingShifts();
      this.cdr.markForCheck();
      return;
    },
    onEventDelete: (args: MbscEventDeleteEvent) => {
      this.myEvents = this.myEvents.filter((e) => e.id !== args.event.id);
      this.updateMissingShifts();
      this.cdr.markForCheck();
      this.notify.toast({
        message: (args.event.title as string) + ' deleted',
      });
    },
    onEventDragStart: (args: MbscEventDragEvent) => {
      this.draggedEventStart = args.event.start as Date | null;
      this.draggedEventEnd = args.event.end as Date | null;
      this.draggedEventResource = args.event.resource as string | null;
    },
    onEventUpdateFailed: () => {
      this.notify.toast({
        message: 'Already assigned',
      });
    },
    onEventUpdate: (args: MbscEventUpdateEvent) => {
      const event = args.event;
      const dayStart = new Date(event.start as Date);
      dayStart.setHours(6, 0, 0, 0);
      const dragStartDay = new Date(this.draggedEventStart!);
      dragStartDay.setHours(6, 0, 0, 0);
      if (+dayStart !== +dragStartDay) {
        return false;
      }

      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);
      dayEnd.setHours(6, 0, 0, 0);

      const dayEvents = this.myEvents.filter((e: MbscCalendarEvent) => {
        const eStart = new Date(e.start as Date);
        return eStart >= dayStart && eStart < dayEnd;
      });

      const conflicts = dayEvents.filter(
        (ev: MbscCalendarEvent) =>
          ev.id !== event.id && (ev.resource === event.resource || +new Date(ev.start as Date) === +new Date(event.start as Date)),
      );
      const evStart = new Date(event.start as Date);
      event.title = this.getTitle(evStart.getHours());
      event.color = this.getColor(evStart.getHours());

      if (conflicts.length) {
        let shouldReturn = false;
        conflicts.forEach((sh: MbscCalendarEvent, i: number) => {
          if (sh.resource === event.resource) {
            if (event.start && +event.start === +new Date(sh.start as Date)) {
              shouldReturn = true;
            }
            conflicts[i] = { ...sh, resource: this.draggedEventResource! };
          } else {
            conflicts[i] = {
              ...sh,
              start: this.draggedEventStart!,
              end: this.draggedEventEnd!,
              title: this.getTitle(new Date(this.draggedEventStart!).getHours()),
              color: this.getColor(new Date(this.draggedEventStart!).getHours()),
            };
          }
        });
        if (shouldReturn) {
          return false;
        }
        const toUpdate = [...conflicts, event];
        this.myEvents = this.myEvents.map((e) => {
          const u = toUpdate.find((u) => u.id === e.id);
          return u || e;
        });
      } else {
        if (dayEvents.some((ev) => ev.id === event.id)) {
          this.myEvents = this.myEvents.map((e) => (e.id === event.id ? event : e));
        }
      }

      this.updateMissingShifts();
      this.draggedEventStart = null;
      this.draggedEventEnd = null;
      this.draggedEventResource = null;
      this.cdr.markForCheck();
      return;
    },
    groupBy: 'date',
    resources: this.myResources,
    view: {
      scheduler: {
        type: 'week',
        allDay: false,
        startTime: '06:00',
        endTime: '06:00+1',
        timeCellStep: 120,
        timeLabelStep: 120,
      },
    },
  };

  getResourceStyle(resource: MbscResource, day: Date): Record<string, string> {
    return day && this.crewsWithoutShift[resource.id + day.toISOString()]
      ? { color: '#53000080', background: '#ffdbd280', margin: '-0.5em', padding: '0.5em' }
      : {};
  }
}
