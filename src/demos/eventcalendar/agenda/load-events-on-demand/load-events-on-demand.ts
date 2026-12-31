import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, Inject, PLATFORM_ID, ViewEncapsulation } from '@angular/core';
import {
  MbscCalendarEvent,
  MbscEventcalendarView,
  MbscModule,
  MbscPageLoadingEvent,
  Notifications,
  setOptions /* localeImport */,
} from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-agenda-load-events-on-demand',
  styleUrl: './load-events-on-demand.css',
  encapsulation: ViewEncapsulation.None,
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
  myView: MbscEventcalendarView = { agenda: { type: 'month' } };

  onPageLoading(event: MbscPageLoadingEvent): void {
    const request = ++this.lastRequest;
    const year = event.firstDay.getFullYear();
    const month = event.firstDay.getMonth();

    this.http
      .get<MbscCalendarEvent[]>('https://node.mobiscroll.com/trial/monthlyevents/?year=' + year + '&month=' + month + '&vers=5')
      .subscribe((resp) => {
        // Skip outdated answers: only the last request counts
        if (request !== this.lastRequest) {
          return;
        }

        this.myEvents = resp;
        // The toast needs the DOM: during server-side rendering the events load, but no toast is shown
        if (isPlatformBrowser(this.platformId)) {
          this.notify.toast({
            message: 'New events loaded',
          });
        }
        this.cdr.markForCheck();
      });
  }
}
