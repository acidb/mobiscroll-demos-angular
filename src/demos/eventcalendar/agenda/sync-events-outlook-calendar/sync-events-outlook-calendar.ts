import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  MbscCalendarEvent,
  MbscDateType,
  MbscEventcalendarView,
  MbscModule,
  MbscPageLoadingEvent,
  MbscPopup,
  MbscPopupOptions,
  Notifications,
  setOptions /* localeImport */,
} from '@mobiscroll/angular';
import { outlookCalendarSync } from '@mobiscroll/calendar-integration';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-agenda-sync-events-outlook-calendar',
  styleUrl: './sync-events-outlook-calendar.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './sync-events-outlook-calendar.html',
  providers: [Notifications],
  standalone: true,
  imports: [FormsModule, MbscModule],
})
export class AppComponent implements OnInit {
  constructor(
    public notify: Notifications,
    private cdr: ChangeDetectorRef,
  ) {}

  @ViewChild('popup', { static: false }) popup!: MbscPopup;

  @ViewChild('calButton') anchorElm!: ElementRef;

  calendarData: Record<string, { checked: boolean }> = {};
  calendarIds: string[] = [];
  lastRequest = 0;
  lastSession = 0;
  isLoggedIn = false;
  isLoading = false;
  startDate!: Date;
  endDate!: Date;
  myAnchor!: HTMLButtonElement;
  myCalendars: { name: string; id: string }[] = [];
  myEvents: MbscCalendarEvent[] = [];
  myView: MbscEventcalendarView = { agenda: { type: 'month' } };
  selectedDate: MbscDateType = new Date();
  timer?: ReturnType<typeof setTimeout>;

  popupOptions: MbscPopupOptions = {
    contentPadding: false,
    display: 'anchored',
    scrollLock: false,
    showOverlay: false,
    touchUi: false,
    width: 400,
  };

  onPageLoading(args: MbscPageLoadingEvent): void {
    this.startDate = args.viewStart;
    this.endDate = args.viewEnd;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (this.calendarIds.length) {
        this.loadEvents();
      }
    }, 200);
  }

  onError(resp: { message: string }): void {
    this.notify.toast({
      message: resp.message,
    });
  }

  onSignedIn(): void {
    const session = ++this.lastSession;

    this.isLoggedIn = true;
    this.calendarIds = [];
    outlookCalendarSync
      .getCalendars()
      .then((calendars) => {
        // Skip the answer after a log-out
        if (session !== this.lastSession) {
          return;
        }

        calendars.sort((a: { isDefaultCalendar: boolean }) => (a.isDefaultCalendar ? -1 : 1));

        for (const c of calendars) {
          this.calendarIds.push(c.id);
          this.calendarData[c.id] = { checked: true };
        }

        this.myCalendars = calendars;
        this.cdr.markForCheck();

        this.loadEvents();
      })
      .catch((error) => {
        if (session === this.lastSession) {
          this.onError(error);
        }
      });
  }

  onSignedOut(): void {
    // The answers of running requests are outdated too
    ++this.lastRequest;
    ++this.lastSession;
    this.isLoading = false;
    this.calendarIds = [];
    this.calendarData = {};
    this.isLoggedIn = false;
    this.myCalendars = [];
    this.myEvents = [];
    this.popup.close();
  }

  loadEvents(): void {
    const request = ++this.lastRequest;

    this.isLoading = true;
    // An error that getEvents() throws at once goes to the same catch
    Promise.resolve()
      .then(() => outlookCalendarSync.getEvents(this.calendarIds, this.startDate, this.endDate))
      .then((resp) => {
        // Skip outdated answers: only the last request counts
        if (request !== this.lastRequest) {
          return;
        }

        // Leave out the calendars that were switched off in the meantime
        this.myEvents = resp.filter((event: MbscCalendarEvent) => this.calendarIds.includes(event['outlookCalendarId']));
        this.isLoading = false;
        this.cdr.markForCheck();
      })
      .catch((error) => {
        if (request === this.lastRequest) {
          this.isLoading = false;
          this.cdr.markForCheck();
          this.onError(error);
        }
      });
    this.cdr.markForCheck();
  }

  toggleCalendar(ev: Event, calendarId: string): void {
    const checked = (ev.target as HTMLInputElement).checked;
    this.calendarData[calendarId].checked = checked;

    if (checked) {
      this.calendarIds = [...this.calendarIds, calendarId];
      this.loadEvents();
    } else {
      this.calendarIds = this.calendarIds.filter((id) => id !== calendarId);
      this.myEvents = this.myEvents.filter((event) => event['outlookCalendarId'] !== calendarId);
    }
  }

  openPopup(): void {
    this.myAnchor = this.anchorElm.nativeElement;
    this.popup.open();
  }

  navigate(): void {
    this.selectedDate = new Date();
  }

  signOut(): void {
    outlookCalendarSync.signOut().catch((error) => {
      this.onError(error);
    });
  }

  signIn(): void {
    if (!outlookCalendarSync.isSignedIn()) {
      outlookCalendarSync.signIn().catch((error) => {
        this.onError(error);
      });
    }
  }

  ngOnInit(): void {
    outlookCalendarSync.init({
      clientId: '<YOUR_OUTLOOK_CLIENT_ID>',
      redirectUri: '<YOUR_OUTLOOK_REDIRECT_URI>',
      onSignedIn: () => {
        this.onSignedIn();
        this.cdr.markForCheck();
      },
      onSignedOut: () => {
        this.onSignedOut();
        this.cdr.markForCheck();
      },
    });
  }
}
