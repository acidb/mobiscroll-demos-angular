import { Component, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

const now = new Date();
const week = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 6);

@Component({
  selector: 'app-range-mobile-desktop-usage',
  styleUrl: './mobile-desktop-usage.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './mobile-desktop-usage.html',
  standalone: true,
  imports: [FormsModule, MbscModule],
})
export class AppComponent {
  isPickerOpen = false;
  thisWeek = [now, week];

  openPicker(): void {
    this.isPickerOpen = true;
  }

  handleClose(): void {
    this.isPickerOpen = false;
  }
}
