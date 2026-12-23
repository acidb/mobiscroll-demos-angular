import { ChangeDetectorRef, Component, ViewEncapsulation } from '@angular/core';
import {
  dayjsTimezone,
  MbscCalendarEvent,
  MbscCalendarInvalid,
  MbscEventcalendarView,
  MbscEventCreatedEvent,
  MbscEventDeletedEvent,
  MbscEventUpdatedEvent,
  MbscModule,
  MbscPageLoadedEvent,
  MbscTimezonePlugin,
  Notifications,
  setOptions /* localeImport */,
} from '@mobiscroll/angular';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { dyndatetime } from '../../../../app/app.util';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjsTimezone.dayjs = dayjs;

setOptions({
  // locale,
  // theme
});

const timeOffColor = '#ffbaba4d';
const offsets: Record<string, number> = {};

// The calendar dates hold the wall-clock time of the display time zone, which is UTC
function getUtcTime(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes());
}

// The time in the resource's time zone, with the offset applied in UTC mode.
// A local date cannot hold the hour that the browser's own daylight saving change skips.
// The offsets are cached, the time zone conversion is slow and the cells are rendered often.
function getLocalTime(time: number, timezone: string) {
  const key = timezone + time;

  if (offsets[key] === undefined) {
    offsets[key] = dayjs(time).tz(timezone).utcOffset();
  }
  return dayjs.utc(time).add(offsets[key], 'minute');
}

function getHourColor(hour: number): string {
  if (hour < 6 || hour >= 22) {
    return timeOffColor;
  }
  if (hour < 8 || hour >= 18) {
    return '#a5ceff4d'; // Flex hours
  }
  return '#f7f7bb4d'; // Working hours
}

// The time off hours of the displayed range, as invalids.
// They use the same hour colors as the cells, so the time off cells always match the closed hours.
function getTimeOff(resources: { id: number; timezone: string }[], start: number, end: number) {
  const invalid: MbscCalendarInvalid[] = [];

  for (const resource of resources) {
    let rangeStart: number | null = null;

    // Check every displayed hour in the resource's own time zone
    for (let time = start; time <= end; time += 3600000) {
      const isOff = time < end && getHourColor(getLocalTime(time, resource.timezone).hour()) === timeOffColor;

      if (isOff && rangeStart === null) {
        rangeStart = time;
      } else if (!isOff && rangeStart !== null) {
        invalid.push({ start: new Date(rangeStart), end: new Date(time), resource: resource.id });
        rangeStart = null;
      }
    }
  }
  return invalid;
}

@Component({
  selector: 'app-timeline-timezone-meeting-planner',
  styleUrl: './timezone-meeting-planner.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './timezone-meeting-planner.html',
  providers: [Notifications],
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {
  constructor(
    private notify: Notifications,
    private cdr: ChangeDetectorRef,
  ) {}
  myEvents: MbscCalendarEvent[] = [
    {
      start: dyndatetime('y,m,d,13'),
      end: dyndatetime('y,m,d,15'),
      title: 'General orientation',
      color: '#76c96a',
      resource: [1, 2, 3, 4, 5, 6],
    },
  ];
  myResources = [
    {
      id: 1,
      name: 'Keila Delores',
      timezone: 'utc',
      city: 'UTC',
      img: 'https://img.mobiscroll.com/demos/f1.png',
      organizer: true,
    },
    {
      id: 2,
      name: 'Gene Cortez',
      timezone: 'America/Chicago',
      city: 'Chicago',
      img: 'https://img.mobiscroll.com/demos/m1.png',
    },
    {
      id: 3,
      name: 'Paula Bush',
      timezone: 'America/New_York',
      city: 'New York',
      img: 'https://img.mobiscroll.com/demos/f2.png',
    },
    {
      id: 4,
      name: 'Pete Nichols',
      timezone: 'Europe/London',
      city: 'London',
      img: 'https://img.mobiscroll.com/demos/m2.png',
    },
    {
      id: 5,
      name: 'Jean Pearson',
      timezone: 'Europe/Berlin',
      city: 'Berlin',
      img: 'https://img.mobiscroll.com/demos/m3.png',
    },
    {
      id: 6,
      name: 'Thelma Cain',
      timezone: 'Europe/Bucharest',
      city: 'Bucharest',
      img: 'https://img.mobiscroll.com/demos/f3.png',
    },
  ];
  myInvalid: MbscCalendarInvalid[] = [];

  private loadedStart = 0;

  myView: MbscEventcalendarView = {
    timeline: {
      type: 'week',
      timeLabelStep: 1440,
    },
  };

  myTimezonePlugin: MbscTimezonePlugin = dayjsTimezone;
  myDefaultEvent(): MbscCalendarEvent {
    return { color: '#76c96a', resource: [1, 2, 3, 4, 5, 6] };
  }

  getHourText(date: Date, timezone: string): string {
    return getLocalTime(getUtcTime(date), timezone).format('h A');
  }

  // The cell background shows the working, flex and time off hours of the resource.
  // Painting them in the cell is much faster than passing them in the colors option.
  getCellColor(date: Date, timezone: string): string {
    return getHourColor(getLocalTime(getUtcTime(date), timezone).hour());
  }

  onPageLoaded(args: MbscPageLoadedEvent): void {
    const start = getUtcTime(args.firstDay);
    const end = getUtcTime(args.lastDay);

    // Update only when the displayed week changes, new options would trigger another page load
    if (start !== this.loadedStart) {
      this.loadedStart = start;
      this.myInvalid = getTimeOff(this.myResources, start, end);
      this.cdr.markForCheck();
    }
  }

  onEventCreated(args: MbscEventCreatedEvent): void {
    setTimeout(() => {
      this.myEvents = [...this.myEvents, args.event];
      this.notify.toast({
        message: 'Event created',
      });
      this.cdr.markForCheck();
    });
  }

  onEventUpdated(args: MbscEventUpdatedEvent): void {
    setTimeout(() => {
      const index = this.myEvents.findIndex((x) => x.id === args.event.id);
      const newEventList = [...this.myEvents];

      newEventList.splice(index, 1, args.event);
      this.myEvents = newEventList;
      this.notify.toast({
        message: 'Event updated',
      });
      this.cdr.markForCheck();
    });
  }

  onEventDeleted(args: MbscEventDeletedEvent): void {
    setTimeout(() => {
      this.myEvents = this.myEvents.filter((item) => item.id !== args.event.id);
      this.cdr.markForCheck();
    });
  }

  createUpdateEvent(event: any, isNew: boolean): void {
    this.notify.confirm({
      title: 'Are you sure you want to proceed?',
      message: "It looks like someone from the team won't be able to join the meeting.",
      okText: 'Yes',
      cancelText: 'No',
      callback: (res) => {
        if (res) {
          if (isNew) {
            this.myEvents = [...this.myEvents, event];
          } else {
            const index = this.myEvents.findIndex((x) => x.id === event.id);
            const newEventList = [...this.myEvents];

            newEventList.splice(index, 1, event);
            this.myEvents = newEventList;
          }

          this.notify.toast({
            message: isNew ? 'Event created' : 'Event updated',
          });
        }
        this.cdr.markForCheck();
      },
    });
  }

  getTitleTime(data: any): string {
    const timezone = data.currentResource.timezone;

    return (
      getLocalTime(getUtcTime(data.startDate), timezone).format('hh:mm A') +
      ' - ' +
      getLocalTime(getUtcTime(data.endDate), timezone).format('hh:mm A')
    );
  }
}
