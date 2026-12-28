import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // theme
});

@Component({
  selector: 'app-forms-mobile',
  templateUrl: './mobile.html',
  standalone: true,
  imports: [FormsModule, MbscModule],
})
export class AppComponent {
  deductFromStore = true;
}
