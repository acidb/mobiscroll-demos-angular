import { Component } from '@angular/core';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';
import { dyndatetime } from '../../../../app/app.util';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-calendar-recurring-values',
  templateUrl: './recurring-values.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {
  invalids = [
    {
      recurring: {
        repeat: 'daily', // Possible values: 'daily', 'weekly', 'monthly', 'yearly'
        from: dyndatetime('y,m,1'), // The start date of the occurrences
        until: dyndatetime('y,m+2,0'), // The end date of the occurrences
      },
      recurringException: [dyndatetime('y,m,d'), new Date(dyndatetime('y,m,d+1'))], // Can contain string or date object
      recurringExceptionRule: {
        repeat: 'monthly',
        day: 10,
      },
    },
    {
      recurring: {
        repeat: 'weekly',
        weekDays: 'SA', // Comma separated list of the week days, possible values: 'SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'
        interval: 2, // The time interval for the rule (every 2 weeks in this example)
      },
    },
    {
      recurring: {
        repeat: 'monthly',
        day: 15,
        count: 12, // The number of occurrences
      },
    },
    {
      recurring: {
        repeat: 'yearly',
        day: 1,
        month: 1,
      },
    },
  ];
}
