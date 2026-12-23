import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-scheduler-disable-all-day-events',
  templateUrl: './disable-all-day-events.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent implements OnInit {
  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
  ) {}

  events: any;

  ngOnInit() {
    this.http.jsonp('https://trial.mobiscroll.com/events/?vers=5', 'callback').subscribe((resp: any) => {
      this.events = resp;
      this.cdr.markForCheck();
    });
  }
}
