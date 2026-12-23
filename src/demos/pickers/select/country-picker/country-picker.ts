import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit, ViewEncapsulation } from '@angular/core';
import { MbscModule, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-select-country-picker',
  styleUrl: './country-picker.css',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './country-picker.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent implements OnInit {
  myData: any;

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.http.get('https://node.mobiscroll.com/trial/content/countries.json').subscribe((resp: any) => {
      const countries = [];
      for (const country of resp) {
        countries.push({ text: country.text, value: country.value });
      }
      this.myData = countries;
      this.cdr.markForCheck();
    });
  }
}
