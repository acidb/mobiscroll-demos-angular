import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MbscDatepickerOptions, MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';
import { dyndatetime } from '../../../../app/app.util';

setOptions({
  // locale,
  // theme
});

const minDate = dyndatetime('y,m,d');
const maxDate = dyndatetime('y,m+6,d');

@Component({
  selector: 'app-calendar-appointment-booking',
  styleUrl: './appointment-booking.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './appointment-booking.html',
  standalone: true,
  imports: [FormsModule, MbscModule],
})
export class AppComponent {
  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
  ) {}

  multiple = [dyndatetime('y,m+1,11'), dyndatetime('y,m+1,16'), dyndatetime('y,m+1,17')];

  singleLabels = [];
  singleInvalid = [];
  datetimeLabels = [];
  datetimeInvalid = [];
  multipleLabels = [];
  multipleInvalid = [];
  lastSingle?: Date;
  lastDatetime?: Date;
  lastMultiple?: Date;

  singleSettings: MbscDatepickerOptions = {
    display: 'inline',
    controls: ['calendar'],
    min: minDate,
    max: maxDate,
    pages: 'auto',
    onPageLoading: (args) => {
      this.lastSingle = args.firstDay;
      this.getPrices(args.firstDay, (bookings: any) => {
        // Skip a late answer for an earlier page
        if (args.firstDay === this.lastSingle) {
          this.singleLabels = bookings.labels;
          this.singleInvalid = bookings.invalid;
          this.cdr.markForCheck();
        }
      });
    },
  };

  datetimeSettings: MbscDatepickerOptions = {
    display: 'inline',
    cssClass: 'booking-datetime',
    controls: ['calendar', 'timegrid'],
    min: minDate,
    max: maxDate,
    minTime: '08:00',
    maxTime: '19:59',
    stepMinute: 60,
    onPageLoading: (args) => {
      this.lastDatetime = args.firstDay;
      this.getDatetimes(args.firstDay, (bookings: any) => {
        // Skip a late answer for an earlier page
        if (args.firstDay === this.lastDatetime) {
          this.datetimeLabels = bookings.labels;
          this.datetimeInvalid = bookings.invalid;
          this.cdr.markForCheck();
        }
      });
    },
  };

  multipleSettings: MbscDatepickerOptions = {
    display: 'inline',
    controls: ['calendar'],
    min: minDate,
    max: maxDate,
    pages: 'auto',
    selectMultiple: true,
    onPageLoading: (args) => {
      this.lastMultiple = args.firstDay;
      this.getBookings(args.firstDay, (bookings: any) => {
        // Skip a late answer for an earlier page
        if (args.firstDay === this.lastMultiple) {
          this.multipleLabels = bookings.labels;
          this.multipleInvalid = bookings.invalid;
          this.cdr.markForCheck();
        }
      });
    },
  };

  getPrices(d: Date, callback: any): void {
    const myInvalid: any = [];
    const myLabels: any = [];
    const y = d.getFullYear();
    const m = d.getMonth();

    this.http.get('https://node.mobiscroll.com/trial/getprices/?year=' + y + '&month=' + m).subscribe((bookings: any) => {
      for (const booking of bookings) {
        const date = new Date(booking.d);

        if (booking.price > 0) {
          myLabels.push({
            start: date,
            title: '$' + booking.price,
            textColor: '#e1528f',
          });
        } else {
          myInvalid.push(date);
        }
      }
      callback({ labels: myLabels, invalid: myInvalid });
    });
  }

  getDatetimes(d: Date, callback: any): void {
    let myInvalid: any = [];
    const myLabels: any = [];
    const y = d.getFullYear();
    const m = d.getMonth();

    this.http.get('https://node.mobiscroll.com/trial/getbookingtime/?year=' + y + '&month=' + m).subscribe((bookings: any) => {
      for (const booking of bookings) {
        const date = new Date(booking.d);
        if (booking.nr > 0) {
          myLabels.push({
            start: date,
            title: booking.nr + ' SPOTS',
            textColor: '#e1528f',
          });
          myInvalid = [...myInvalid, ...booking.invalid];
        } else {
          myInvalid.push(date);
        }
      }
      callback({ labels: myLabels, invalid: myInvalid });
    });
  }

  getBookings(d: Date, callback: any): void {
    const myInvalid: any = [];
    const myLabels: any = [];
    const y = d.getFullYear();
    const m = d.getMonth();

    this.http.get('https://node.mobiscroll.com/trial/getbookings/?year=' + y + '&month=' + m).subscribe((bookings: any) => {
      for (const booking of bookings) {
        const date = new Date(booking.d);
        if (booking.nr > 0) {
          myLabels.push({
            start: date,
            title: booking.nr + ' SPOTS',
            textColor: '#e1528f',
          });
        } else {
          myInvalid.push(date);
        }
      }
      callback({ labels: myLabels, invalid: myInvalid });
    });
  }
}
