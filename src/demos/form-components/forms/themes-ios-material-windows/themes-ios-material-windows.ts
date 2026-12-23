import { Component } from '@angular/core';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // theme
});

@Component({
  selector: 'app-forms-themes-ios-material-windows',
  templateUrl: './themes-ios-material-windows.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {
  sel = 'Opel';
  sw = true;
  ch = true;
  ra = 1;
}
