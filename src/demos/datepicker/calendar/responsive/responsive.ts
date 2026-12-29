import { Component } from '@angular/core';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-calendar-responsive',
  templateUrl: './responsive.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {
  responsive: any = {
    xsmall: {
      display: 'bottom',
      touchUi: true,
    },
    small: {
      display: 'anchored',
      touchUi: true,
    },
    custom: {
      // Custom breakpoint
      breakpoint: 800,
      display: 'anchored',
      touchUi: false,
    },
  };
}
