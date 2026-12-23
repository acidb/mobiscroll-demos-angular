import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // theme
});

@Component({
  selector: 'app-forms-radio-button',
  templateUrl: './radio-button.html',
  standalone: true,
  imports: [FormsModule, MbscModule],
})
export class AppComponent {
  group = 'opt1';
  colors = 'success';
}
