import { Component } from '@angular/core';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-calendar-multiple-select',
  templateUrl: './multiple-select.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {}
