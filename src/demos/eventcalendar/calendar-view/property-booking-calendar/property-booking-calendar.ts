import { CommonModule } from '@angular/common';
import { Component, ViewEncapsulation } from '@angular/core';
import {
  MbscCalendarDayData,
  MbscCalendarEvent,
  MbscEventcalendarView,
  MbscModule,
  MbscNewEventData,
  Notifications,
  setOptions /* localeImport */,
} from '@mobiscroll/angular';
import { dyndatetime } from '../../../../app/app.util';

setOptions({
  // locale,
  // theme
});

const airBnB = 'https://img.mobiscroll.com/demos/air-bnb-icon.png';
const booking = 'https://img.mobiscroll.com/demos/booking-icon.png';
const makeMyTrip = 'https://img.mobiscroll.com/demos/make-my-trip-icon.png';

@Component({
  selector: 'app-eventcalendar-property-booking',
  styleUrl: './property-booking-calendar.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './property-booking-calendar.html',
  providers: [Notifications],
  standalone: true,
  imports: [CommonModule, MbscModule],
})
export class AppComponent {
  constructor(private notify: Notifications) {}

  myEvents: MbscCalendarEvent[] = [
    {
      start: dyndatetime('y,m,d-18,12'),
      end: dyndatetime('y,m,d-15,12'),
      icon: airBnB,
      title: 'Mary Smith',
      color: '#fffa61',
    },
    {
      start: dyndatetime('y,m,d-7,12'),
      end: dyndatetime('y,m,d-1,12'),
      title: 'James Johnson',
      icon: airBnB,
      color: '#fffa61',
    },
    {
      start: dyndatetime('y,m,d-12,12'),
      end: dyndatetime('y,m,d-9,12'),
      title: 'Patricia Williams',
      icon: airBnB,
      color: '#fffa61',
    },
    {
      start: dyndatetime('y,m,d+3,12'),
      end: dyndatetime('y,m,d+5,12'),
      title: 'Michael Brown',
      icon: airBnB,
      color: '#fffa61',
    },
    {
      start: dyndatetime('y,m,d+10,12'),
      end: dyndatetime('y,m,d+11,12'),
      title: 'Jennifer Jones',
      icon: booking,
      color: '#ff9999',
    },
    {
      start: dyndatetime('y,m,d,12'),
      end: dyndatetime('y,m,d+3,12'),
      title: 'Robert Garcia',
      icon: booking,
      color: '#ff9999',
    },
    {
      start: dyndatetime('y,m,d+19,12'),
      end: dyndatetime('y,m,d+20,12'),
      title: 'Linda Miller',
      icon: booking,
      color: '#ff9999',
    },
    {
      start: dyndatetime('y,m,d+26,12'),
      end: dyndatetime('y,m,d+27,12'),
      title: 'John Davis',
      icon: booking,
      color: '#ff9999',
    },
    {
      start: dyndatetime('y,m,d-15,12'),
      end: dyndatetime('y,m,d-13,12'),
      title: 'Elizabeth Rodriguez',
      icon: makeMyTrip,
      color: '#a0efaa',
    },
    {
      start: dyndatetime('y,m,d+13,12'),
      end: dyndatetime('y,m,d+15,12'),
      title: 'David Martinez',
      icon: makeMyTrip,
      color: '#a0efaa',
    },
    {
      start: dyndatetime('y,m,d+16,12'),
      end: dyndatetime('y,m,d+18,12'),
      title: 'Barbara Wilson',
      icon: makeMyTrip,
      color: '#a0efaa',
    },
    {
      start: dyndatetime('y,m,d-9,12'),
      end: dyndatetime('y,m,d-8,12'),
      title: 'William Anderson',
      icon: makeMyTrip,
      color: '#a0efaa',
    },
    {
      start: dyndatetime('y,m,d+23,12'),
      end: dyndatetime('y,m,d+26,12'),
      title: 'Susan Taylor',
      icon: makeMyTrip,
      color: '#a0efaa',
    },
    {
      start: dyndatetime('y,m,d+6,12'),
      end: dyndatetime('y,m,d+9,12'),
      title: 'Richard Jackson',
      icon: airBnB,
      color: '#fffa61',
    },
  ];

  myView: MbscEventcalendarView = {
    calendar: {
      type: 'month',
      eventDisplay: 'exact',
    },
  };

  handleDefaultEvent(args: MbscNewEventData) {
    const start = new Date(args.start.setHours(12));
    const end = new Date(args.start.getFullYear(), args.start.getMonth(), args.start.getDate() + 1, 12);
    return {
      title: 'New reservation',
      start,
      end,
    };
  }

  // A night is booked when a reservation spans the midnight following the given day
  getWeekSummary(args: MbscCalendarDayData) {
    const events = args.events || [];
    const day = new Date(args.startDate!);
    let nights = 0;
    let bookedNights = 0;
    let checkIns = 0;

    while (day <= args.endDate!) {
      const midnight = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
      const isBooked = events.some((ev) => new Date(ev.start as string) < midnight && new Date(ev.end as string) > midnight);
      nights++;
      bookedNights += isBooked ? 1 : 0;
      day.setDate(day.getDate() + 1);
    }

    events.forEach((ev) => {
      const start = new Date(ev.start as string);
      if (start >= args.startDate! && start < day) {
        checkIns++;
      }
    });

    const occupancy = nights ? Math.round((bookedNights / nights) * 100) : 0;

    return {
      bookedNights,
      checkIns,
      level: occupancy >= 70 ? 'high' : occupancy >= 40 ? 'medium' : 'low',
      nights,
      occupancy,
    };
  }

  handleOverlap() {
    this.notify.toast({
      message: 'Reservations cannot overlap',
    });
  }
}
