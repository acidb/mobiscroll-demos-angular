To download and run this example locally, please follow the instructions [in the readme file of the project](https://github.com/acidb/mobiscroll-demos-angular?tab=readme-ov-file#mobiscroll-angular-demos).

To see this example live, check it out on our [demo page](https://demo.mobiscroll.com/angular/timeline/custom-range-view#).

## Demo description

The timeline comes with [built-in support for day, week, month and year views](https://demo.mobiscroll.com/angular/timeline/multiple-days-weeks-months-quarters-years-variable-resolution#). For those situations where a custom range makes more sense, it is possible to override the calendar navigation component with a [range picker](https://demo.mobiscroll.com/angular/range/date-filtering-with-predefined-ranges#).

The calendar header can be easily customized and a two-way synchronization needs to be kept between the timeline and range picker.

## Implementation instructions

- Start with `view: { timeline: { type: 'day', size: 14, eventDisplay: 'fill' } }` as the default view: 14 days from the current day, with events that fill the width of their days. `size` is the number of days; it is updated whenever the user selects a new range.
- Define 6 resources with `id`, `name`, and `color`: `1` Resource A (`#e20000`), `2` Resource B (`#76e083`), `3` Resource C (`#4981d6`), `4` Resource D (`#e25dd2`), `5` Resource E (`#1dab2f`), and `6` Resource F (`#d6d145`).
- The header has two parts: on the left the label of the visible range, which opens the range picker, and on the right a `div` with the class `md-custom-range-view-controls` around the previous button, the `Today` button, and the next button. Its CSS puts the three to the right end: `.md-custom-range-view-controls { display: flex; flex: 1 0 auto; justify-content: flex-end; align-items: center; }`.
- The range picker is a date picker with `select: 'range'`, `display: 'anchored'`, `showOverlay: false`, `touchUi: true`, and `buttons: []`. Without buttons, it closes by itself when the end date is chosen.
- The label has the look of the title of the calendar: a button with `variant: 'flat'` and the class `mbsc-calendar-button`, and in it a `span` with the class `mbsc-calendar-title`.
- When the visible days change, `args.firstDay` is the first visible day, and `args.lastDay` is the day after the last visible one, so the end of the range is one day before it: `new Date(end.getFullYear(), end.getMonth(), end.getDate() - 1)`. Write both into the label and into the picker, which keeps the picker in sync when the user moves with the arrows.
- Store the start and the end as the last complete range: each time the visible days change, and each time the user chooses a new range. Otherwise, closing the picker after an arrow click can bring back an older range.
- The text of the label is `MMM D, YYYY` for one day, and two dates with ` - ` between them for several, such as `Dec 30, 2026 - Jan 12, 2027`.
- When the picker closes with a start and an end, count the days: `Math.round(Math.abs((end.setHours(0) - start.setHours(0)) / (24 * 60 * 60 * 1000))) + 1`. Set the view to `{ timeline: { type: 'day', size: ..., eventDisplay: 'fill' } }` with this `size`, set `refDate` to the start, and navigate to the start. `refDate` makes the page begin on the chosen day. When the end is missing, put the last complete range back into the picker.
- Build the header in an `ng-template` inside `<mbsc-eventcalendar>`, and pass its reference to `[headerTemplate]`. Put the `mbsc-datepicker` attribute and the options of the picker on the `div` around the `mbsc-button` of the label: a click on it opens the picker. The other `div` holds an `mbsc-calendar-prev`, an `mbsc-calendar-today`, and an `mbsc-calendar-next`.
- Bind the picker to a field of the component with `[(ngModel)]` (import `FormsModule`), the label to another, and `[view]`, `[refDate]`, and `[(selectedDate)]` to three more. Keep the stored start and end in two fields of their own. In `(onClose)` of the picker, when the chosen range has a start and an end, set the view, the `refDate`, and the selected date from it, and store both. When the end is missing, set the field of the picker to the stored start and end.
- Read the visible days in `onPageLoaded` inside `[options]`, and store the start and the end there. Then, in a `setTimeout`, set the label, the value of the picker, and the selected date, which gets the first visible day, and call `markForCheck()` of the `ChangeDetectorRef`. Format the dates with `formatDate('MMM D, YYYY', date)`, imported from `@mobiscroll/angular`.
- The demo sets `encapsulation: ViewEncapsulation.None` on the component. This CSS is only for elements of your own template, so it works without this setting as well.
- The demo loads its events once, as JSON, from `https://node.mobiscroll.com/trial/timeline-events/`. The answer is an array of events, which can be passed on as it is. The `resource` of an event is the id of its resource.
- Call `HttpClient.get(url)` in `ngOnInit`. When the events arrive, set the events field of the component and call `markForCheck()` of the `ChangeDetectorRef`, so that the calendar shows them. Bind the field to `[data]`.
- The calendar fills the height that it gets: the rows stretch, or scroll inside it when there are more than fit. Give the element around the calendar a height, for example `height: 100%` on it and on every element around it up to the page. Without a height, the calendar is as tall as its rows.

## What this demo shows

- A desktop timeline layout with a custom date range arranged horizontally and resources arranged vertically on the left.
- **Header** The header shows the visible date range on the left, at the start the 14 days from the current day, such as `Dec 30, 2026 - Jan 12, 2027`. Clicking it opens a range picker below it, where users choose a custom range instead of using only fixed day, week, month, or year views. The picker closes when the end date is chosen, and the timeline shows exactly the chosen days. For a range of one day, the header shows one date.
- **Header navigation** The previous and next arrows move the timeline by the number of days in the range. The `Today` button between them goes back to the days around the current date, and keeps the length of the range.
- **Custom range view** The strip below the header displays the days in the selected range, with the current date highlighted.
- **Resources** Six resources, `Resource A` to `Resource F`, are shown vertically on the left side of the timeline as individual rows.
- **Event labels** Events are rendered as labels in the color of their resource inside the day cells, with the event title.
- **Date positioning** Events are positioned according to both their assigned resource and their days. Each event fills the full width of its day, also when it takes only a few hours.
- **Event interaction** Events are highlighted on hover.
- **Event selection** Clicking an event selects and highlights it.
- **Scrolling** When the days or the rows don't fit, the timeline scrolls horizontally or vertically.

## Best for

- **Conference and event planning** Coordinate multi-day conferences, trade shows, workshops, festivals, corporate events, meetings, and sessions.
- **Project and program management** Track project phases, milestones, launches, deadlines, and team activities across several weeks in one timeline view.
- **Business travel and itineraries** Plan business trips, tours, client visits, training programs, and travel schedules while keeping appointments visible.
- **Marketing and campaign planning** Manage campaigns, content schedules, product launches, promotional events, and key milestones over extended periods.
