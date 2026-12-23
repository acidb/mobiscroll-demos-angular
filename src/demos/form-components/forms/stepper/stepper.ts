import { Component } from '@angular/core';
import { MbscModule, setOptions } from '@mobiscroll/angular';

setOptions({
  // theme,
});

@Component({
  selector: 'app-forms-stepper',
  templateUrl: './stepper.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {}
