import { Component } from '@angular/core';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-range-customizing-labels-selection',
  templateUrl: './customizing-labels-selection.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {}
