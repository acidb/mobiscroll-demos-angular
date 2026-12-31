import { ChangeDetectorRef, Component, OnInit, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  MbscCalendarEvent,
  MbscEventcalendarView,
  MbscModule,
  MbscPageLoadingEvent,
  Notifications,
  setOptions /* localeImport */,
} from '@mobiscroll/angular';
import { googleCalendarSync } from '@mobiscroll/calendar-integration';

setOptions({
  // locale,
  // theme
});

const CALENDAR_ID = 'theacidmedia.net_8l6v679q5j2f7q8lpmcjr4mm3k@group.calendar.google.com';

@Component({
  selector: 'app-agenda-load-events-from-google-calendar',
  styleUrl: './load-events-from-google-calendar.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './load-events-from-google-calendar.html',
  standalone: true,
  imports: [FormsModule, MbscModule],
})
export class AppComponent implements OnInit {
  constructor(
    public notify: Notifications,
    private cdr: ChangeDetectorRef,
  ) {}

  currentView = 'agenda';
  firstDay!: Date;
  lastDay!: Date;
  lastRequest = 0;
  isLoading = false;
  myEvents: MbscCalendarEvent[] = [];
  myView: MbscEventcalendarView = {
    calendar: { type: 'week' },
    agenda: { type: 'week' },
  };

  onPageLoading(event: MbscPageLoadingEvent): void {
    const start = event.viewStart;
    const end = event.viewEnd;

    // Calculate dates
    // (pre-load events for previous and next pages as well)
    if (this.currentView === 'month') {
      this.firstDay = start;
      this.lastDay = end;
    } else {
      this.firstDay = new Date(start.getFullYear(), start.getMonth(), start.getDate() - 7);
      this.lastDay = new Date(end.getFullYear(), end.getMonth(), end.getDate() + 7);
    }
    this.loadEvents();
  }

  onError(resp?: string | { error?: string; result?: { error?: { message?: string } } }): void {
    this.notify.toast({
      message: typeof resp === 'string' ? resp : resp?.error || resp?.result?.error?.message || 'An error occurred',
    });
  }

  loadEvents(): void {
    const request = ++this.lastRequest;

    this.isLoading = true;
    googleCalendarSync
      .getEvents(CALENDAR_ID, this.firstDay, this.lastDay)
      .then((resp) => {
        // Skip outdated answers: only the last request counts
        if (request !== this.lastRequest) {
          return;
        }

        this.myEvents = resp;
        this.isLoading = false;
        this.cdr.markForCheck();
      })
      .catch((error) => {
        if (request === this.lastRequest) {
          this.isLoading = false;
          this.cdr.markForCheck();
          this.onError(error);
        }
      });
  }

  changeView(): void {
    setTimeout(() => {
      switch (this.currentView) {
        case 'month':
          this.myView = { calendar: { labels: true } };
          break;
        case 'week':
          this.myView = { scheduler: { type: 'week' } };
          break;
        case 'day':
          this.myView = { scheduler: { type: 'day' } };
          break;
        case 'agenda':
        default:
          this.myView = {
            calendar: { type: 'week' },
            agenda: { type: 'week' },
          };
          break;
      }
      this.cdr.markForCheck();
    });
  }

  ngOnInit(): void {
    googleCalendarSync.init({
      apiKey: '<YOUR_GOOGLE_API_KEY>',
      onInit: () => {
        this.loadEvents();
        this.cdr.markForCheck();
      },
    });
  }
}
