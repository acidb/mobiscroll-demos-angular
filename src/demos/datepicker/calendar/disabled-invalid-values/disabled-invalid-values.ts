import { Component } from '@angular/core';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';
import { dyndatetime } from '../../../../app/app.util';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-calendar-disabled-invalid-values',
  templateUrl: './disabled-invalid-values.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {
  invalid = [
    dyndatetime('y,m,d-2'),
    dyndatetime('y,m,d+2'),
    {
      recurring: {
        repeat: 'weekly',
        weekDays: 'SA,SU',
      },
    },
    {
      recurring: {
        repeat: 'yearly',
        day: 24,
        month: 12,
      },
    },
    {
      recurring: {
        repeat: 'yearly',
        day: 31,
        month: 12,
      },
    },
    {
      recurring: {
        repeat: 'monthly',
        day: 1,
      },
    },
    {
      recurring: {
        repeat: 'monthly',
        day: -1,
      },
    },
    {
      start: dyndatetime('y,m,d-12'),
      end: dyndatetime('y,m,d-6'),
    },
    {
      start: dyndatetime('y,m,d+6'),
      end: dyndatetime('y,m,d+12'),
    },
  ];
}
