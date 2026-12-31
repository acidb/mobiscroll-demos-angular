import { ChangeDetectorRef, Component, OnInit, ViewEncapsulation } from '@angular/core';
import {
  MbscCalendarEvent,
  MbscEventcalendarOptions,
  MbscEventcalendarView,
  MbscModule,
  Notifications,
  setOptions /* localeImport */,
} from '@mobiscroll/angular';
import { googleCalendarSync } from '@mobiscroll/calendar-integration';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-timeline-load-events-from-google-calendar',
  styleUrl: './load-events-from-google-calendar.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './load-events-from-google-calendar.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent implements OnInit {
  constructor(
    public notify: Notifications,
    private cdr: ChangeDetectorRef,
  ) {}

  myEvents: MbscCalendarEvent[] = [];
  firstDay!: Date;
  lastDay!: Date;
  lastRequest = 0;
  calView: MbscEventcalendarView = {
    timeline: {
      type: 'month',
      eventDisplay: 'fill',
    },
  };
  calendars: any[] = [
    { id: 'en.french#holiday@group.v.calendar.google.com', name: 'Holidays in France', color: '#D81B60' },
    { id: 'en.german#holiday@group.v.calendar.google.com', name: 'Holidays in Germany', color: '#F4511E' },
    { id: 'en.hungarian#holiday@group.v.calendar.google.com', name: 'Holidays in Hungary', color: '#AD1457' },
    { id: 'en.indian#holiday@group.v.calendar.google.com', name: 'Holidays in India', color: '#E4C441' },
    { id: 'en.romanian#holiday@group.v.calendar.google.com', name: 'Holidays in Romania', color: '#0B8043' },
    { id: 'en.uk#holiday@group.v.calendar.google.com', name: 'Holidays in United Kingdom', color: '#3F51B5' },
    { id: 'en.usa#holiday@group.v.calendar.google.com', name: 'Holidays in United States', color: '#8E24AA' },
  ];
  calendarIds = this.calendars.map((cal) => cal.id);

  calOptions: MbscEventcalendarOptions = {
    clickToCreate: false,
    dragToCreate: false,
    exclusiveEndDates: true,
    resources: this.calendars,
    view: {
      timeline: {
        type: 'month',
        eventDisplay: 'fill',
      },
    },
    onPageLoading: (args: any) => {
      const start = args.firstDay;
      const end = args.lastDay;

      // Calculate dates
      // (pre-load events for previous and next pages as well)
      this.firstDay = new Date(start.getFullYear(), start.getMonth() - 1, start.getDate());
      this.lastDay = new Date(end.getFullYear(), end.getMonth() + 1, end.getDate());

      this.loadEvents();
    },
  };

  loadEvents(): void {
    const request = ++this.lastRequest;

    googleCalendarSync
      .getEvents(this.calendarIds, this.firstDay, this.lastDay)
      .then((resp: any[]) => {
        // Skip outdated answers: only the last request counts
        if (request !== this.lastRequest) {
          return;
        }

        resp.forEach((event) => {
          event.resource = event.googleCalendarId;
        });
        this.myEvents = resp;
        this.cdr.markForCheck();
      })
      .catch((error: any) => {
        if (request === this.lastRequest) {
          this.onError(error);
        }
      });
  }

  onError(resp: any): void {
    this.notify.toast({
      message: typeof resp === 'string' ? resp : resp?.error || resp?.result?.error?.message || 'An error occurred',
    });
  }

  ngOnInit(): void {
    googleCalendarSync.init({
      apiKey: '<YOUR_GOOGLE_API_KEY>',
      onInit: () => {
        this.loadEvents();
      },
    });
  }
}
