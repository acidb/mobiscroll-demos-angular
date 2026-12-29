import { AfterViewInit, ChangeDetectorRef, Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  formatDate,
  MbscDatepicker,
  MbscDatepickerOptions,
  MbscDateType,
  MbscInput,
  MbscModule,
  MbscPopup,
  MbscPopupOptions,
  MbscSelectData,
  MbscSelectOptions,
  options,
  setOptions /* localeImport */,
} from '@mobiscroll/angular';
import { dyndatetime } from '../../../../app/app.util';

setOptions({
  // locale,
  // theme
});

const now = new Date();
const day = now.getDay();
const monday = now.getDate() - day + (day === 0 ? -6 : 1);
const startDate = dyndatetime('y,m,d');
const endDate = dyndatetime('y,m,d+6');

@Component({
  selector: 'app-range-date-filtering-with-predefined-ranges',
  styleUrl: './date-filtering-with-predefined-ranges.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './date-filtering-with-predefined-ranges.html',
  standalone: true,
  imports: [FormsModule, MbscModule],
})
export class AppComponent implements OnInit, AfterViewInit {
  constructor(private cdr: ChangeDetectorRef) {}

  @ViewChild('popup', { static: false })
  popup!: MbscPopup;

  @ViewChild('calendar', { static: false })
  calendar!: MbscDatepicker;

  @ViewChild('input', { static: false })
  input!: MbscInput;

  inputElm!: HTMLElement;
  dateInput = '';
  selected = 'custom';
  selectedDate: MbscDateType[] | null = [startDate, endDate];
  appliedPreset = 'custom';
  appliedRange: MbscDateType[] | null = [startDate, endDate];
  disableInput = false;

  respPopup: Record<string, MbscPopupOptions & { breakpoint?: number }> = {
    xsmall: {
      display: 'bottom',
      touchUi: true,
      buttons: [
        {
          text: 'Apply',
          handler: () => this.applyClick(),
        },
        'cancel',
      ],
    },
    custom: {
      breakpoint: 576,
      buttons: [],
      display: 'anchored',
      anchorAlign: 'start',
      touchUi: false,
      scrollLock: false,
      showArrow: false,
      maxWidth: 920,
    },
  };

  respSelect = {
    xsmall: {
      touchUi: true,
    },
    small: {
      touchUi: false,
    },
  };

  myData: MbscSelectData[] = [
    {
      value: 'custom',
      text: 'Custom',
    },
    {
      value: 'today',
      text: 'Today',
    },
    {
      value: 'yesterday',
      text: 'Yesterday',
    },
    {
      value: 'last-week',
      text: 'Last week',
    },
    {
      value: 'last-month',
      text: 'Last month',
    },
    {
      value: 'last-7-days',
      text: 'Last 7 days',
    },
    {
      value: 'last-30-days',
      text: 'Last 30 days',
    },
  ];

  selectOptions: MbscSelectOptions = {
    responsive: {
      xsmall: {
        touchUi: true,
      },
      small: {
        touchUi: false,
      },
    },
    onChange: (args) => {
      const s = args.value;

      if (s === 'custom') {
        this.disableInput = false;
      } else {
        this.disableInput = true;

        switch (s) {
          case 'today':
            this.selectedDate = [dyndatetime('y,m,d'), dyndatetime('y,m,d')];
            break;
          case 'yesterday':
            this.selectedDate = [dyndatetime('y,m,d-1'), dyndatetime('y,m,d-1')];
            break;
          case 'last-week':
            this.selectedDate = [
              new Date(now.getFullYear(), now.getMonth(), monday - 7),
              new Date(now.getFullYear(), now.getMonth(), monday - 1),
            ];
            break;
          case 'last-month':
            this.selectedDate = [dyndatetime('y,m-1,1'), dyndatetime('y,m,0')];
            break;
          case 'last-7-days':
            this.selectedDate = [dyndatetime('y,m,d-6'), dyndatetime('y,m,d')];
            break;
          case 'last-30-days':
            this.selectedDate = [dyndatetime('y,m,d-29'), dyndatetime('y,m,d')];
            break;
          default:
            break;
        }
      }
      this.selected = s;
    },
  };

  calendarOptions: MbscDatepickerOptions = {
    controls: ['calendar'],
    select: 'range',
    display: 'inline',
    showRangeLabels: false,
    pages: 'auto',
    showOnClick: false,
    showOnFocus: false,
    onChange: () => {
      this.disableInput = false;
      this.selected = 'custom';
    },
  };

  inputClick(): void {
    // Go back to the applied range, a cancelled one is forgotten
    this.selected = this.appliedPreset;
    this.selectedDate = this.appliedRange;
    this.disableInput = this.appliedPreset !== 'custom';
    this.calendar.setActiveDate('start');
    this.popup.open();
  }

  changeInputValue(start: MbscDateType, end: MbscDateType): void {
    const locale = options.locale || {};
    const dateFormat = locale.dateFormat || 'MM/DD/YYYY';

    // An empty range means no filter
    this.dateInput = start ? formatDate(dateFormat, new Date(start as Date)) + ' - ' + formatDate(dateFormat, new Date(end as Date)) : '';
  }

  applyClick(): void {
    const date = this.selectedDate || [];
    const start = date[0] || date[1];
    const end = date[1] || date[0];

    this.changeInputValue(start, end);
    this.appliedPreset = this.selected;
    this.appliedRange = start ? [start, end] : null;
    this.popup.close();
  }

  cancelClick(): void {
    this.popup.close();
  }

  ngOnInit(): void {
    this.changeInputValue(startDate, endDate);
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.inputElm = this.input.nativeElement;
      this.cdr.markForCheck();
    });
  }
}
