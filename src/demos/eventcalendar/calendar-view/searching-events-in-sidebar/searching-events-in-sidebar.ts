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
  listEvents: MbscCalendarEvent[] = [];
  listView: MbscEventcalendarView = { agenda: { type: 'year', size: 5 } };
  timer?: ReturnType<typeof setTimeout>;
  selectedEvent: MbscCalendarEvent[] = [];
  displayResults = false;

  onInput(ev: Event): void {
    const searchText = (ev.target as HTMLInputElement).value;

    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (searchText.length > 0) {
        this.http
          .jsonp<MbscCalendarEvent[]>('https://trial.mobiscroll.com/searchevents/?text=' + searchText, 'callback')
          .subscribe((resp: MbscCalendarEvent[]) => {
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
    const start = formatDate('YYYY-MM-DD', args.viewStart);
    const end = formatDate('YYYY-MM-DD', args.viewEnd);

    setTimeout(() => {
      this.http
        .jsonp<MbscCalendarEvent[]>('https://trial.mobiscroll.com/searchevents/?start=' + start + '&end=' + end, 'callback')
        .subscribe((resp) => {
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
