import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MbscCalendarEvent, MbscEventcalendarView, MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-eventcalendar-show-more-all-labels',
  templateUrl: './show-more-all-labels.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent implements OnInit {
  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
  ) {}

  myEvents: MbscCalendarEvent[] = [];

  allLabelsView: MbscEventcalendarView = { calendar: { type: 'month', labels: 'all' } };
  nrLabelsView: MbscEventcalendarView = { calendar: { type: 'month', labels: 3 } };
  fitLabelsView: MbscEventcalendarView = { calendar: { labels: true } };
  allLabelsWeekView: MbscEventcalendarView = { calendar: { type: 'week', labels: 'all' } };
  nrLabelsWeekView: MbscEventcalendarView = { calendar: { type: 'week', labels: 3 } };
  fitLabelsWeekView: MbscEventcalendarView = { calendar: { type: 'week', labels: true } };

  ngOnInit(): void {
    this.http.jsonp<MbscCalendarEvent[]>('https://trial.mobiscroll.com/events/?vers=5', 'callback').subscribe((resp) => {
      this.myEvents = resp;
      this.cdr.markForCheck();
    });
  }
}
