import { Component } from '@angular/core';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-range-rtl-right-to-left',
  templateUrl: './rtl-right-to-left.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {}
