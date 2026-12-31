import { Component, ViewChild, ViewEncapsulation } from '@angular/core';
import { MbscModule, MbscPopup, MbscPopupOptions, setOptions /* localeImport */ } from '@mobiscroll/angular';

setOptions({
  // locale,
  // theme
});

@Component({
  selector: 'app-popup-mobile-desktop-display',
  encapsulation: ViewEncapsulation.None,
  templateUrl: './mobile-desktop-display.html',
  standalone: true,
  imports: [MbscModule],
})
export class AppComponent {
  @ViewChild('popupAnchored', { static: false }) popupAnchored!: MbscPopup;
  @ViewChild('popupTop', { static: false }) popupTop!: MbscPopup;
  @ViewChild('popupCenter', { static: false }) popupCenter!: MbscPopup;
  @ViewChild('popupBottom', { static: false }) popupBottom!: MbscPopup;
  @ViewChild('popupLeft', { static: false }) popupLeft!: MbscPopup;
  @ViewChild('popupRight', { static: false }) popupRight!: MbscPopup;

  popupAnchor: HTMLElement | undefined;

  anchoredOptions: MbscPopupOptions = {
    display: 'anchored',
    buttons: ['cancel', 'ok'],
  };
  topOptions: MbscPopupOptions = {
    display: 'top',
    buttons: ['cancel', 'ok'],
  };
  centerOptions: MbscPopupOptions = {
    display: 'center',
    buttons: ['cancel', 'ok'],
  };
  bottomOptions: MbscPopupOptions = {
    display: 'bottom',
    buttons: ['cancel', 'ok'],
  };
  leftOptions: MbscPopupOptions = {
    display: 'left',
    buttons: ['cancel', 'ok'],
  };
  rightOptions: MbscPopupOptions = {
    display: 'right',
    buttons: ['cancel', 'ok'],
  };

  openAnchored(ev: any): void {
    this.popupAnchor = ev.currentTarget;
    this.popupAnchored.open();
  }

  openTop(): void {
    this.popupTop.open();
  }

  openCenter(): void {
    this.popupCenter.open();
  }

  openBottom(): void {
    this.popupBottom.open();
  }

  openLeft(): void {
    this.popupLeft.open();
  }

  openRight(): void {
    this.popupRight.open();
  }
}
