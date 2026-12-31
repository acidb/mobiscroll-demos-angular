import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  MbscCalendarEvent,
  MbscEventcalendarOptions,
  MbscModule,
  MbscPopup,
  MbscPopupOptions,
  MbscResource,
  Notifications,
  setOptions /* localeImport */,
} from '@mobiscroll/angular';
import { googleCalendarSync } from '@mobiscroll/calendar-integration';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-timeline-sync-events-google-calendar',
  styleUrl: './sync-events-google-calendar.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './sync-events-google-calendar.html',
  providers: [Notifications],
  standalone: true,
  imports: [CommonModule, FormsModule, MbscModule],
})
export class AppComponent implements OnInit {
  constructor(
    public notify: Notifications,
    private cdr: ChangeDetectorRef,
  ) {}

  @ViewChild('popup', { static: false }) popup!: MbscPopup;

  @ViewChild('calButton') anchorElm!: ElementRef;

  myEvents: MbscCalendarEvent[] = [];

  isEditable = false;
  isLoggedIn = false;
  isLoading = false;
  calendarIds: string[] = [];
  lastRequest = 0;
  lastSession = 0;
  myCalendars: any = [];
  readonlyCalendars: string[] = [];
  startDate!: Date;
  endDate!: Date;
  debounce: any;
  calendarData: any = {};
  myResources: MbscResource[] = [];
  myInvalids: any[] = [];
  myAnchor: any;
  selectedDate: any = new Date();

  calendarOptions: MbscEventcalendarOptions = {
    view: {
      timeline: {
        type: 'week',
        eventDisplay: 'fill',
      },
    },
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
      if (googleCalendarSync.isSignedIn()) {
        const event = args.event;
        const calendarId = event.resource;
        if (this.readonlyCalendars.indexOf(calendarId) !== -1) {
          this.notify.toast({
            message: 'This calendar is readonly',
          });
        } else {
          const session = this.lastSession;
          googleCalendarSync
            .addEvent(calendarId, event)
            .then((resp: any) => {
              // Skip the answer after a log-out
              if (session !== this.lastSession) {
                return;
              }

              resp.resource = event.resource;
              this.myEvents = [...this.myEvents.filter((item) => item.id !== event.id), resp];
              this.notify.toast({
                message: 'Event created in "' + this.calendarData[calendarId].name + '" calendar',
              });
              this.cdr.markForCheck();
            })
            .catch((error: any) => {
              this.myEvents = this.myEvents.filter((item) => item.id !== event.id);
              this.onError(error);
              this.cdr.markForCheck();
            });
        }
      }
    },
    onEventUpdate: (args) => {
      if (googleCalendarSync.isSignedIn()) {
        this.notify
          .confirm({
            title: 'Are you sure you want to update this event?',
            message: 'This action will affect your Google Calendar event.',
            okText: 'Update',
          })
          .then((result) => {
            const event = args.event;
            if (result) {
              const calendarId = event['googleCalendarId'];
              const session = this.lastSession;
              googleCalendarSync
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
      if (googleCalendarSync.isSignedIn()) {
        this.notify
          .confirm({
            title: 'Are you sure you want to delete this event?',
            message: 'This action will remove the event from your Google Calendar as well.',
            okText: 'Delete',
          })
          .then((result) => {
            if (result) {
              const event = args.event;
              const calendarId = event['googleCalendarId'];
              const session = this.lastSession;
              googleCalendarSync
                .deleteEvent(calendarId, event)
                .then(() => {
                  // Skip the answer after a log-out
                  if (session !== this.lastSession) {
                    return;
                  }

                  this.myEvents = this.myEvents.filter((item) => item.id !== event.id);
                  this.notify.toast({
                    message: 'Event deleted from "' + this.calendarData[calendarId].name + '" calendar',
                  });
                  this.cdr.markForCheck();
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

  popupOptions: MbscPopupOptions = {
    width: 400,
    touchUi: false,
    showOverlay: false,
    scrollLock: false,
    contentPadding: false,
    display: 'anchored',
  };

  ngOnInit(): void {
    googleCalendarSync.init({
      apiKey: '<YOUR_GOOGLE_API_KEY>',
      clientId: '<YOUR_GOOGLE_CLIENT_ID>',
      onSignedIn: () => {
        const session = ++this.lastSession;

        this.isLoggedIn = true;
        googleCalendarSync
          .getCalendars()
          .then((calendars: any) => {
            // Skip the answer after a log-out
            if (session !== this.lastSession) {
              return;
            }

            const newCalendarIds = [];
            const newResources = [];
            const readonlyCals = [];

            calendars.sort((a: { primary: boolean }) => (a.primary ? -1 : 1));

            for (const c of calendars) {
              newCalendarIds.push(c.id);
              newResources.push({ id: c.id, name: c.summary, color: c.backgroundColor });
              this.calendarData[c.id] = { name: c.summary, color: c.backgroundColor, checked: true };
              if (!(c.accessRole === 'writer' || c.accessRole === 'owner')) {
                readonlyCals.push(c.id);
              }
            }

            this.myCalendars = calendars;
            this.calendarIds = newCalendarIds;
            this.myResources = newResources;
            this.readonlyCalendars = readonlyCals;

            this.myInvalids = [
              {
                recurring: {
                  repeat: 'daily',
                },
                resource: readonlyCals,
              },
            ];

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
        this.popup.close();
        this.myCalendars = [];
        this.calendarIds = [];
        this.calendarData = {};
        this.myEvents = [];
        this.myResources = [];
        this.myInvalids = [];
        this.readonlyCalendars = [];
        this.cdr.markForCheck();
      },
    });
  }

  onError(resp: any): void {
    this.notify.toast({
      message: typeof resp === 'string' ? resp : resp?.error || resp?.result?.error?.message || 'An error occurred',
    });
  }

  changeEditable(ev: any): void {
    this.isEditable = ev.target.checked;
  }

  loadEvents(): void {
    const request = ++this.lastRequest;

    this.isLoading = true;
    googleCalendarSync
      .getEvents(this.calendarIds, this.startDate, this.endDate)
      .then((resp: any) => {
        // Skip outdated answers: only the last request counts
        if (request !== this.lastRequest) {
          return;
        }

        resp.forEach((event: any) => {
          event.resource = event.googleCalendarId;
        });
        this.myEvents = resp;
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
      const newResource = this.calendarData[calendarId];
      this.myResources = [...this.myResources, { id: calendarId, name: newResource.name, color: newResource.color }];
      this.calendarIds = [...this.calendarIds, calendarId];
    } else {
      this.myResources = this.myResources.filter((r) => r.id !== calendarId);
      this.calendarIds = this.calendarIds.filter((id) => id !== calendarId);
    }

    this.loadEvents();
  }

  openPopup(): void {
    this.myAnchor = this.anchorElm.nativeElement;
    this.popup.open();
  }

  navigate(): void {
    this.selectedDate = new Date();
  }

  logOut(): void {
    googleCalendarSync.signOut().catch((error: any) => {
      this.onError(error);
    });
  }

  logIn(): void {
    if (!googleCalendarSync.isSignedIn()) {
      googleCalendarSync.signIn().catch((error: any) => {
        this.onError(error);
      });
    }
  }
}
