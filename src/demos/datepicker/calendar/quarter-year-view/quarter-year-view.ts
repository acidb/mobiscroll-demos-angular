import { Component, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MbscDatepicker, MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

function getQuarter(date: Date): string {
  return 'q' + (Math.floor(date.getMonth() / 3) + 1);
}

@Component({
  selector: 'app-calendar-quarter-year-view',
  styleUrl: './quarter-year-view.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './quarter-year-view.html',
  standalone: true,
  imports: [FormsModule, MbscModule],
})
export class AppComponent {
  @ViewChild('calendar')
  calendar!: MbscDatepicker;

  viewType = getQuarter(new Date());
  calType: 'year' | 'month' | 'week' = 'month';
  selectedDate = new Date();
  activeDate = new Date();

  changeView(): void {
    const year = this.activeDate.getFullYear();
    let date: Date;
    switch (this.viewType) {
      case 'q1':
        this.calType = 'month';
        date = new Date(year, 1, 1);
        break;
      case 'q2':
        this.calType = 'month';
        date = new Date(year, 4, 1);
        break;
      case 'q3':
        this.calType = 'month';
        date = new Date(year, 7, 1);
        break;
      case 'q4':
        this.calType = 'month';
        date = new Date(year, 10, 1);
        break;
      case 'year':
        this.calType = 'year';
        date = new Date(year, this.activeDate.getMonth(), 1);
        break;
      default:
        this.calType = 'year';
        date = new Date(year, this.activeDate.getMonth(), 1);
    }
    this.activeDate = date;
    this.calendar.navigate(date);
  }
  onPageChange(args: any): void {
    this.viewType = this.calType === 'year' ? 'year' : getQuarter(args.firstDay);
    this.activeDate = args.firstDay;
  }
}
