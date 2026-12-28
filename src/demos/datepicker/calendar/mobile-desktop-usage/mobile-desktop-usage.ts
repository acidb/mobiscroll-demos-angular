import { Component, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-calendar-mobile-desktop-usage',
  styleUrl: './mobile-desktop-usage.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './mobile-desktop-usage.html',
  standalone: true,
  imports: [FormsModule, MbscModule],
})
export class AppComponent {
  isPickerOpen = false;
  today = new Date();

  openPicker(): void {
    this.isPickerOpen = true;
  }

  handleClose(): void {
    this.isPickerOpen = false;
  }
}
