import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MbscModule, setOptions } from '@mobiscroll/angular';

setOptions({
  // theme,
});

@Component({
  selector: 'app-forms-segmented',
  templateUrl: './segmented.html',
  standalone: true,
  imports: [FormsModule, MbscModule],
})
export class AppComponent {
  multi = ['mon', 'thu'];
}
