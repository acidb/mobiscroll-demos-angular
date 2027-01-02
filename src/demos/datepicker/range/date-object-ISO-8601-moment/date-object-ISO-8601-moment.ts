import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';
import moment from 'moment';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-range-date-object-iso-8601-moment',
  templateUrl: './date-object-ISO-8601-moment.html',
  standalone: true,
  imports: [FormsModule, MbscModule],
})
export class AppComponent {
  date: Date[] | undefined;
  iso: string[] | undefined;
  momentJs: any;
  moment = moment;

  setDate(): void {
    this.date = [new Date(2020, 10, 15), new Date(2020, 10, 21)];
  }

  setISO(): void {
    this.iso = ['2020-05-20', '2020-05-26'];
  }

  setMoment(): void {
    // Make sure that moment js is loaded
    this.momentJs = [moment([2020, 2, 6]), moment([2020, 2, 12])];
  }
}
