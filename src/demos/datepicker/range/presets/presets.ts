import { Component, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MbscModule, Notifications, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-range-presets',
  styleUrl: './presets.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './presets.html',
  providers: [Notifications],
  standalone: true,
  imports: [FormsModule, MbscModule],
})
export class AppComponent {
  constructor(private notify: Notifications) {}

  range: any;

  today(): void {
    const now = new Date();
    this.range = [now, now];
    this.notify.toast({
      message: 'Today Selected',
    });
  }

  yesterday(): void {
    const now = new Date();
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    this.range = [yesterday, yesterday];
    this.notify.toast({
      message: 'Yesterday Selected',
    });
  }

  thisWeek(): void {
    const now = new Date();
    const startWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    const endWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() + 6);
    this.range = [startWeek, endWeek];
    this.notify.toast({
      message: 'This Week Selected',
    });
  }

  lastMonth(): void {
    const now = new Date();
    const startMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    this.range = [startMonth, endMonth];
    this.notify.toast({
      message: 'Last Month Selected',
    });
  }

  clear(): void {
    this.range = null;
    this.notify.toast({
      message: 'Clear Value',
    });
  }
}
