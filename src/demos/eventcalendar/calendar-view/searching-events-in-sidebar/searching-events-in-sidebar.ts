import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, ViewChild, ViewEncapsulation } from '@angular/core';
import {
  formatDate,
  MbscCalendarEvent,
  MbscEventcalendar,
  MbscEventcalendarView,
  MbscEventClickEvent,
  MbscModule,
  MbscPageLoadingEvent,
  setOptions /* localeImport */,
} from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-eventcalendar-searching-events-in-sidebar',
  styleUrl: './searching-events-in-sidebar.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './searching-events-in-sidebar.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {
  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
  ) {}

  @ViewChild('calendar', { static: false })
  calendar!: MbscEventcalendar;

  calEvents: MbscCalendarEvent[] = [];
  calView: MbscEventcalendarView = { calendar: { labels: true } };
  lastRequest = 0;
  lastSearch = 0;
  listEvents: MbscCalendarEvent[] = [];
  listView: MbscEventcalendarView = { agenda: { type: 'year', size: 5 } };
  timer?: ReturnType<typeof setTimeout>;
  selectedEvent: MbscCalendarEvent[] = [];
  displayResults = false;

  onInput(ev: Event): void {
    const searchText = (ev.target as HTMLInputElement).value;
    const search = ++this.lastSearch;

    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (searchText.length > 0) {
        this.http
          .get<MbscCalendarEvent[]>('https://node.mobiscroll.com/trial/searchevents/?text=' + searchText)
          .subscribe((resp: MbscCalendarEvent[]) => {
            // Skip outdated results: only the last search counts
            if (search !== this.lastSearch) {
              return;
            }

            this.listEvents = resp;
            this.displayResults = true;
            this.cdr.markForCheck();
          });
      } else {
        this.displayResults = false;
        this.cdr.markForCheck();
      }
    }, 200);
  }

  onPageLoading(args: MbscPageLoadingEvent): void {
    const request = ++this.lastRequest;
    const start = formatDate('YYYY-MM-DD', args.viewStart);
    const end = formatDate('YYYY-MM-DD', args.viewEnd);

    setTimeout(() => {
      this.http
        .get<MbscCalendarEvent[]>('https://node.mobiscroll.com/trial/searchevents/?start=' + start + '&end=' + end)
        .subscribe((resp) => {
          // Skip outdated answers: only the last request counts
          if (request !== this.lastRequest) {
            return;
          }

          this.calEvents = resp;
          this.cdr.markForCheck();
        });
    });
  }

  onEventClick(args: MbscEventClickEvent): void {
    this.calendar.navigateToEvent(args.event);
    this.selectedEvent = [args.event];
  }
}
