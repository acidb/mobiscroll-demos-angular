import { Component } from '@angular/core';
import { localeEs, MbscModule, setOptions } from '@mobiscroll/angular';

setOptions({
  // theme
});

@Component({
  selector: 'app-calendar-localization',
  templateUrl: './localization.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {
  myLocale = localeEs; // Sets the language of the component
}
