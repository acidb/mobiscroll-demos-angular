import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, Inject, PLATFORM_ID } from '@angular/core';
import { MbscCalendarEvent, MbscEventcalendarOptions, MbscModule, Notifications, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme,
});

@Component({
  selector: 'app-scheduler-load-events-on-demand',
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

  eventSettings: MbscEventcalendarOptions = {
    // drag,
    view: {
      scheduler: { type: 'day' },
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

          for (const value of data) {
            newEvents.push({
              start: value.start,
              end: value.end || '',
              allDay: value.allDay,
              title: value.title,
              color: value.color,
            });
          }

          this.myEvents = newEvents;
          this.cdr.markForCheck();

          // The toast needs the DOM: during server-side rendering the events load, but no toast is shown
          if (isPlatformBrowser(this.platformId)) {
            this.notify.toast({
              message: 'New events loaded',
            });
          }
        });
    },
  };
}
