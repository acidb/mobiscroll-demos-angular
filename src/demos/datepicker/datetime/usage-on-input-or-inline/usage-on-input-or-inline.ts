import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-datetime-usage-on-input-or-inline',
  templateUrl: './usage-on-input-or-inline.html',
  standalone: true,
  imports: [FormsModule, MbscModule],
})
export class AppComponent {
  pickerStyle: 'standard' | 'outline' | 'box' = 'outline';
}
