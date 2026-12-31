import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MbscCalendarEvent, MbscEventcalendarOptions, MbscModule, Notifications, setOptions /* localeImport */ } from '@mobiscroll/angular';
import { outlookCalendarSync } from '@mobiscroll/calendar-integration';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-eventcalendar-sync-events-outlook-calendar',
  styleUrl: './sync-events-outlook-calendar.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './sync-events-outlook-calendar.html',
  providers: [Notifications],
  standalone: true,
  imports: [CommonModule, FormsModule, MbscModule],
})
export class AppComponent implements OnInit {
  constructor(
    public notify: Notifications,
    private cdr: ChangeDetectorRef,
  ) {}

  myEvents: MbscCalendarEvent[] = [];

  isEditable = false;
  isLoggedIn = false;
  isLoading = false;
  calendarIds: string[] = [];
  lastRequest = 0;
  lastSession = 0;
  myCalendars: any = [];
  startDate!: Date;
  endDate!: Date;
  debounce: any;
  calendarData: any = {};
  primaryCalendarId!: string;

  calendarOptions: MbscEventcalendarOptions = {
    view: {
      calendar: { labels: true },
    },
    extendDefaultEvent: () => ({
      color: this.calendarData[this.primaryCalendarId].color,
    }),
    onPageLoading: (args: any) => {
      this.startDate = args.viewStart;
      this.endDate = args.viewEnd;
      clearTimeout(this.debounce);
      this.debounce = setTimeout(() => {
        if (this.calendarIds.length) {
          this.loadEvents();
        }
      }, 200);
    },
    onEventCreate: (args: any) => {
      if (outlookCalendarSync.isSignedIn()) {
        const event = args.event;
        const session = this.lastSession;
        outlookCalendarSync
          .addEvent(this.primaryCalendarId, event)
          .then((resp: any) => {
            // Skip the answer after a log-out
            if (session !== this.lastSession) {
              return;
            }

            resp.color = event.color;
            this.myEvents = [...this.myEvents.filter((item) => item.id !== event.id), resp];
            this.cdr.markForCheck();
            this.notify.toast({
              message: 'Event created in "' + this.calendarData[this.primaryCalendarId].name + '" calendar',
            });
          })
          .catch((error: any) => {
            this.myEvents = this.myEvents.filter((item) => item.id !== event.id);
            this.onError(error);
            this.cdr.markForCheck();
          });
      }
    },
    onEventUpdate: (args) => {
      if (outlookCalendarSync.isSignedIn()) {
        this.notify
          .confirm({
            title: 'Are you sure you want to update this event?',
            message: 'This action will affect your outlook Calendar event.',
            okText: 'Update',
          })
          .then((result) => {
            const event = args.event;
            if (result) {
              const calendarId = event['outlookCalendarId'];
              const session = this.lastSession;
              outlookCalendarSync
                .updateEvent(calendarId, event)
                .then(() => {
                  // Skip the answer after a log-out
                  if (session !== this.lastSession) {
                    return;
                  }

                  this.notify.toast({
                    message: 'Event updated on "' + this.calendarData[calendarId].name + '" calendar',
                  });
                })
                .catch((error: any) => {
                  this.myEvents = this.myEvents.map((item) => (item.id === event.id ? args.oldEvent! : item));
                  this.cdr.markForCheck();
                  this.onError(error);
                });
            } else {
              this.myEvents = [...this.myEvents.filter((item) => item.id !== event.id), args.oldEvent!];
              this.cdr.markForCheck();
            }
          });
      }
    },
    onEventDelete: (args) => {
      if (outlookCalendarSync.isSignedIn()) {
        this.notify
          .confirm({
            title: 'Are you sure you want to delete this event?',
            message: 'This action will remove the event from your outlook Calendar as well.',
            okText: 'Delete',
          })
          .then((result) => {
            if (result) {
              const event = args.event;
              const calendarId = event['outlookCalendarId'];
              const session = this.lastSession;
              outlookCalendarSync
                .deleteEvent(calendarId, event)
                .then(() => {
                  // Skip the answer after a log-out
                  if (session !== this.lastSession) {
                    return;
                  }

                  this.myEvents = this.myEvents.filter((item) => item.id !== event.id);
                  this.cdr.markForCheck();
                  this.notify.toast({
                    message: 'Event deleted from "' + this.calendarData[calendarId].name + '" calendar',
                  });
                })
                .catch((error: any) => {
                  this.onError(error);
                });
            }
          });
      }
      return false;
    },
  };

  ngOnInit(): void {
    outlookCalendarSync.init({
      clientId: '<YOUR_OUTLOOK_CLIENT_ID>',
      redirectUri: '<YOUR_OUTLOOK_REDIRECT_URI>',
      onSignedIn: () => {
        const session = ++this.lastSession;

        this.isLoggedIn = true;
        outlookCalendarSync
          .getCalendars()
          .then((calendars: any) => {
            // Skip the answer after a log-out
            if (session !== this.lastSession) {
              return;
            }

            calendars.sort((a: { isDefaultCalendar: boolean }) => (a.isDefaultCalendar ? -1 : 1));
            this.myCalendars = calendars;
            this.primaryCalendarId = calendars[0].id;
            this.calendarIds = [...this.calendarIds, this.primaryCalendarId];

            for (const c of calendars) {
              this.calendarData[c.id] = { name: c.name, color: c.hexColor, checked: c.id === this.primaryCalendarId };
            }

            this.loadEvents();
            this.cdr.markForCheck();
          })
          .catch((error: any) => {
            if (session === this.lastSession) {
              this.onError(error);
            }
          });
        this.cdr.markForCheck();
      },
      onSignedOut: () => {
        // The answers of running requests are outdated too
        ++this.lastRequest;
        ++this.lastSession;
        this.isLoading = false;
        this.isLoggedIn = false;
        this.isEditable = false;
        this.myCalendars = [];
        this.calendarIds = [];
        this.calendarData = {};
        this.myEvents = [];
        this.cdr.markForCheck();
      },
    });
  }

  onError(resp: any): void {
    this.notify.toast({
      message: resp.message,
    });
  }

  changeEditable(ev: any): void {
    this.isEditable = ev.target.checked;
  }

  loadEvents(): void {
    const request = ++this.lastRequest;

    this.isLoading = true;
    // An error that getEvents() throws at once goes to the same catch
    Promise.resolve()
      .then(() => outlookCalendarSync.getEvents(this.calendarIds, this.startDate, this.endDate))
      .then((resp: any) => {
        // Skip outdated answers: only the last request counts
        if (request !== this.lastRequest) {
          return;
        }

        // Leave out the calendars that were switched off in the meantime
        this.myEvents = resp.filter((event: MbscCalendarEvent) => this.calendarIds.includes(event['outlookCalendarId']));
        this.isLoading = false;
        this.cdr.markForCheck();
      })
      .catch((error: any) => {
        if (request === this.lastRequest) {
          this.isLoading = false;
          this.cdr.markForCheck();
          this.onError(error);
        }
      });
    this.cdr.markForCheck();
  }

  toggleCalendars(ev: any, calendarId: string): void {
    const checked = ev.target.checked;
    this.calendarData[calendarId].checked = checked;

    if (checked) {
      this.calendarIds = [...this.calendarIds, calendarId];
      this.loadEvents();
    } else {
      this.calendarIds = this.calendarIds.filter((id) => id !== calendarId);
      this.myEvents = this.myEvents.filter((event) => event['outlookCalendarId'] !== calendarId);
    }
  }

  logOut(): void {
    outlookCalendarSync.signOut().catch((error: any) => {
      this.onError(error);
    });
  }

  logIn(): void {
    if (!outlookCalendarSync.isSignedIn()) {
      outlookCalendarSync.signIn().catch((error: any) => {
        this.onError(error);
      });
    }
  }
}
