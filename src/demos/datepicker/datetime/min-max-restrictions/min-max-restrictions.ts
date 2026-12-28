import { Component } from '@angular/core';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';
import { dyndatetime } from '../../../../app/app.util';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-datetime-min-max-restrictions',
  templateUrl: './min-max-restrictions.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {
  minDate = dyndatetime('y,m,d-2');
  maxDate = dyndatetime('y,m,d+14');
  minDateTime = dyndatetime('y,m,d-2,12');
  maxDateTime = dyndatetime('y,m,d+14,12');
}
