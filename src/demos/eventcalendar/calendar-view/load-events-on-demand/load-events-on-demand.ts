import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, Inject, PLATFORM_ID } from '@angular/core';
import { MbscCalendarEvent, MbscEventcalendarOptions, MbscModule, Notifications, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme,
});

@Component({
  selector: 'app-eventcalendar-load-events-on-demand',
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
      calendar: { labels: true },
    },
    onPageLoading: (event: any) => {
      const request = ++this.lastRequest;
      const year = event.month.getFullYear();
      const month = event.month.getMonth();

      this.http
        .get<MbscCalendarEvent[]>('https://node.mobiscroll.com/trial/monthlyevents/?year=' + year + '&month=' + month + '&vers=5')
        .subscribe((data) => {
          // Skip outdated answers: only the last request counts
          if (request !== this.lastRequest) {
            return;
          }

          this.myEvents = data;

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
