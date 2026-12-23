import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit, ViewEncapsulation } from '@angular/core';
import { MbscCalendarEvent, MbscEventcalendarView, MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-timeline-monthly-timetable-vertical-days-horizontal-times',
  styleUrl: './monthly-timetable-vertical-days-horizontal-times.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './monthly-timetable-vertical-days-horizontal-times.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent implements OnInit {
  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
  ) {}

  myEvents: MbscCalendarEvent[] = [];

  view: MbscEventcalendarView = {
    timeline: {
      type: 'month',
      resolutionHorizontal: 'hour',
      resolutionVertical: 'day',
    },
  };

  ngOnInit(): void {
    this.http.jsonp<MbscCalendarEvent[]>('https://trial.mobiscroll.com/timeline-vertical-events/', 'callback').subscribe((resp) => {
      this.myEvents = resp;
      this.cdr.markForCheck();
    });
  }
}
