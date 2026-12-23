import { Component } from '@angular/core';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-range-date-range',
  templateUrl: './date-range.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {}
