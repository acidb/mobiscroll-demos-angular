import { Component } from '@angular/core';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-range-time-range',
  templateUrl: './time-range.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {}
