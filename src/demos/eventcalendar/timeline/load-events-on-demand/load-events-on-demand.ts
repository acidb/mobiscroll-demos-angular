import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, Inject, PLATFORM_ID } from '@angular/core';
import { MbscCalendarEvent, MbscEventcalendarOptions, MbscModule, Notifications, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-timeline-load-events-on-demand',
  templateUrl: './load-events-on-demand.html',
  providers: [Notifications],
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {
  constructor(
    private http: HttpClient,
    private notify: Notifications,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: object,
  ) {}

  myEvents: MbscCalendarEvent[] = [];
  lastRequest = 0;
  myResources = [
    {
      id: 1,
      name: 'Resource A',
      color: '#fdf500',
    },
    {
      id: 2,
      name: 'Resource B',
      color: '#ff0101',
    },
    {
      id: 3,
      name: 'Resource C',
      color: '#01adff',
    },
    {
      id: 4,
      name: 'Resource D',
      color: '#239a21',
    },
    {
      id: 5,
      name: 'Resource E',
      color: '#ff4600',
    },
  ];

  eventSettings: MbscEventcalendarOptions = {
    // drag,
    view: {
      timeline: { type: 'day' },
    },
    onPageLoading: (args) => {
      const request = ++this.lastRequest;
      const year = args.firstDay.getFullYear();
      const month = args.firstDay.getMonth();
      const day = args.firstDay.getDate();

      this.http
        .get<MbscCalendarEvent[]>('https://node.mobiscroll.com/trial/weeklyevents/?year=' + year + '&month=' + month + '&day=' + day)
        .subscribe((data) => {
          // Skip outdated answers: only the last request counts
          if (request !== this.lastRequest) {
            return;
          }

          const newEvents = [];

          for (const d of data) {
            newEvents.push({
              start: d.start,
              end: d.end,
              allDay: d.allDay,
              title: d.title,
              color: d.color,
              resource: d.resource,
            });
          }

          this.myEvents = newEvents;

          // The toast needs the DOM: during server-side rendering the events load, but no toast is shown
          if (isPlatformBrowser(this.platformId)) {
            this.notify.toast({
              message: 'New events loaded',
            });
          }
          this.cdr.markForCheck();
        });
    },
  };
}
