import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MbscCalendarEvent, MbscEventcalendarView, MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-eventcalendar-quarter-year-view',
  styleUrl: './quarter-year-view.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './quarter-year-view.html',
  standalone: true,
  imports: [FormsModule, MbscModule],
})
export class AppComponent implements OnInit {
  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
  ) {}

  myEvents: MbscCalendarEvent[] = [];

  type = 'quarter';
  calHeight = 'auto';

  view: MbscEventcalendarView = {
    calendar: { type: 'month', size: 3, labels: true },
  };

  setType(ev: any): void {
    switch (ev.target.value) {
      case 'quarter':
        this.view = { calendar: { type: 'month', size: 3, labels: true } };
        this.calHeight = 'auto';
        break;
      case 'year':
        this.view = { calendar: { type: 'year', labels: true } };
        this.calHeight = '100%';
        break;
    }
  }

  ngOnInit(): void {
    this.http.jsonp<MbscCalendarEvent[]>('https://trial.mobiscroll.com/events/?vers=5', 'callback').subscribe((resp) => {
      this.myEvents = resp;
      this.cdr.markForCheck();
    });
  }
}
