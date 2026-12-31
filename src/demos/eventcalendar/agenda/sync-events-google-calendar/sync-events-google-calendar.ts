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
import { googleCalendarSync } from '@mobiscroll/calendar-integration';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-agenda-sync-events-google-calendar',
  styleUrl: './sync-events-google-calendar.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './sync-events-google-calendar.html',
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
  myCalendars: { summary: string; id: string }[] = [];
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

  onError(resp?: string | { error?: string; result?: { error?: { message?: string } } }): void {
    this.notify.toast({
      message: typeof resp === 'string' ? resp : resp?.error || resp?.result?.error?.message || 'An error occurred',
    });
  }

  onSignedIn(): void {
    const session = ++this.lastSession;

    this.isLoggedIn = true;
    this.calendarIds = [];
    googleCalendarSync
      .getCalendars()
      .then((calendars) => {
        // Skip the answer after a log-out
        if (session !== this.lastSession) {
          return;
        }

        calendars.sort((a: { primary: boolean }) => (a.primary ? -1 : 1));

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
    googleCalendarSync
      .getEvents(this.calendarIds, this.startDate, this.endDate)
      .then((resp) => {
        // Skip outdated answers: only the last request counts
        if (request !== this.lastRequest) {
          return;
        }

        this.myEvents = resp;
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
    } else {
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

  signOut(): void {
    googleCalendarSync.signOut().catch((error) => {
      this.onError(error);
    });
  }

  signIn(): void {
    if (!googleCalendarSync.isSignedIn()) {
      googleCalendarSync.signIn().catch((error) => {
        this.onError(error);
      });
    }
  }

  ngOnInit(): void {
    googleCalendarSync.init({
      apiKey: '<YOUR_GOOGLE_API_KEY>',
      clientId: '<YOUR_GOOGLE_CLIENT_ID>',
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
