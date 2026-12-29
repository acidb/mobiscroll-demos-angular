To download and run this example locally, please follow the instructions [in the readme file of the project](https://github.com/acidb/mobiscroll-demos-angular?tab=readme-ov-file#mobiscroll-angular-demos).

To see this example live, check it out on our [demo page](https://demo.mobiscroll.com/angular/popup/event-hooks#).

## Demo description

The popover ships with different hooks for deep customization.
Events are triggered through the lifecycle of the component where you can tie in custom functionality and code.

While users interact with the UI events like `onInit`, `onOpen`, `onPosition` ... will be triggered.

- **For a complete list of events go to the documentation** See available lifecycle events →

## Related demos

- See available lifecycle events →

## Implementation instructions

- The popup has five lifecycle events, and this demo has a handler for each.
- `onInit` fires once, when the popup is created. `onOpen` fires when it starts opening, and `onClose` when it starts closing. `onDestroy` fires when the popup is removed.
- `onPosition` fires each time the popup is positioned: when it opens, when the window is resized, and, while it is anchored, also when the page scrolls.
- Put the content (the logo, the heading, and the text) between the tags of `<mbsc-popup>`.
- Wire the events as event bindings: `(onInit)`, `(onOpen)`, `(onPosition)`, `(onClose)`, and `(onDestroy)`. Bind each one to a method of the component, such as `(onClose)="onClose($event)"`. The `$event` holds the data of the event, and the instance of the popup in its `inst` property.
- The data of `onClose` has a `source`, which says what closed the popup: `'ok'`, `'cancel'`, `'overlay'` (a click outside), or `'esc'`, for example.
- `display: 'anchored'` together with `anchor` positions the popup next to the button.
- `anchor` is the DOM element of the button. Bind `[anchor]` to a field of the component, and set the field to `$event.currentTarget` in the `(click)` handler of the button, before the popup opens.
- Get the popup with `@ViewChild` from its template reference, and call `popup.open()` in the `(click)` handler of the button. The popup closes by itself. `popup.close()` closes it from the code.
- `buttons: ['ok', 'cancel']` shows the two predefined buttons.
- The demo keeps `display` and `buttons` in an options object of the component (`MbscPopupOptions`) and binds it with `[options]`.

## What this demo shows

- This demo shows a popup that opens from a button, with a handler for each of its five lifecycle events.
- **Opening and closing** The `Open popup` button opens the popup. Its `Ok` and `Cancel` buttons, a click outside, and the Esc key close it.
- **Anchored layout** The popup appears next to the button, below it if there is enough space, with an arrow that points at the button.
- **Custom content** The popup contains a logo, the heading `Welcome to our website!`, and a line of text.
- **Button actions** A gray `Cancel` and a blue `Ok` button at the bottom dismiss the popup.
- **Visual separation** A shadow separates the popup from the underlying content. On touch devices, a modal overlay darkens the page too.
- **Event handlers** The handlers are empty, as a place for your own code, so nothing is displayed when an event fires.

## Best for

- **Lifecycle event discovery** Understanding which popup lifecycle hooks fire during common user interactions.
