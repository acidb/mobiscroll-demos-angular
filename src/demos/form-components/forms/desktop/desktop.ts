import { Component } from '@angular/core';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // theme
});

@Component({
  selector: 'app-forms-desktop',
  templateUrl: './desktop.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {}
