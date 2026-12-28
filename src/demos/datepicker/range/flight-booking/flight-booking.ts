import { CommonModule } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MbscDatepickerTempChangeEvent, MbscDateType, MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

const now = new Date();

@Component({
  selector: 'app-range-flight-booking',
  templateUrl: './flight-booking.html',
  standalone: true,
  imports: [CommonModule, FormsModule, MbscModule],
})
export class AppComponent {
  @ViewChild('calInst')
  inst: any;
  booking: any;
  min = now;
  max = new Date(now.getFullYear(), now.getMonth() + 6, now.getDate());
  invalid = [
    {
      recurring: {
        repeat: 'weekly',
        weekDays: 'TU,TH',
      },
    },
    new Date(now.getFullYear(), now.getMonth(), 25),
  ];
  trip = 'round';
  returnDate = '';
  buttons: any = [
    'cancel',
    {
      disabled: true,
      text: 'One way only',
    },
    'set',
  ];

  changeTripType(args: MbscDatepickerTempChangeEvent): void {
    const start = (args.value as MbscDateType[])[0];
    this.buttons = [
      'cancel',
      {
        disabled: !start,
        handler: () => {
          this.booking = [start, null];
          this.inst.close();
        },
        text: 'One way only',
      },
      'set',
    ];
  }
}
