import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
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

const CALENDAR_ID = 'theacidmedia.net_8l6v679q5j2f7q8lpmcjr4mm3k@group.calendar.google.com';

@Component({
  selector: 'app-eventcalendar-load-events-from-google-calendar',
  styleUrl: './load-events-from-google-calendar.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './load-events-from-google-calendar.html',
  standalone: true,
  imports: [CommonModule, FormsModule, MbscModule],
})
export class AppComponent implements OnInit {
  constructor(
    public notify: Notifications,
    private cdr: ChangeDetectorRef,
  ) {}

  myEvents: MbscCalendarEvent[] = [];
  isLoading = false;
  firstDay!: Date;
  lastDay!: Date;
  lastRequest = 0;
  view = 'month';
  calView: MbscEventcalendarView = {
    calendar: { labels: true },
  };

  calSettings: MbscEventcalendarOptions = {
    exclusiveEndDates: true,
    onPageLoading: (event: any) => {
      const start = event.viewStart;
      const end = event.viewEnd;

      // Calculate dates
      // (pre-load events for previous and next pages as well)
      if (this.view === 'month') {
        this.firstDay = start;
        this.lastDay = end;
      } else {
        this.firstDay = new Date(start.getFullYear(), start.getMonth(), start.getDate() - 7);
        this.lastDay = new Date(end.getFullYear(), end.getMonth(), end.getDate() + 7);
      }
      this.loadEvents();
    },
  };

  loadEvents(): void {
    const request = ++this.lastRequest;

    setTimeout(() => {
      this.isLoading = true;
      this.cdr.markForCheck();
      googleCalendarSync
        .getEvents(CALENDAR_ID, this.firstDay, this.lastDay)
        .then((resp: any) => {
          // Skip outdated answers: only the last request counts
          if (request !== this.lastRequest) {
            return;
          }

          this.myEvents = resp;
          this.isLoading = false;
          this.cdr.markForCheck();
        })
        .catch((error: any) => {
          if (request === this.lastRequest) {
            this.isLoading = false;
            this.cdr.markForCheck();
            this.onError(error);
          }
        });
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

  changeView(): void {
    setTimeout(() => {
      switch (this.view) {
        case 'month':
        default:
          this.calView = {
            calendar: { labels: true },
          };
          break;
        case 'week':
          this.calView = {
            scheduler: { type: 'week' },
          };
          break;
        case 'day':
          this.calView = {
            scheduler: { type: 'day' },
          };
          break;
        case 'agenda':
          this.calView = {
            calendar: { type: 'week' },
            agenda: { type: 'week' },
          };
          break;
      }
      this.cdr.markForCheck();
    });
  }
}
