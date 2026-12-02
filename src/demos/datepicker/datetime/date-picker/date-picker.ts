import { Component } from '@angular/core';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-datetime-date-picker',
  templateUrl: './date-picker.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {}
