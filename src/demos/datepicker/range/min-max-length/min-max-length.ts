import { Component } from '@angular/core';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-range-min-max-length',
  templateUrl: './min-max-length.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {}
