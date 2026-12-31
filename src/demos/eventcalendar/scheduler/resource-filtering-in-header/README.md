To download and run this example locally, please follow the instructions [in the readme file of the project](https://github.com/acidb/mobiscroll-demos-angular?tab=readme-ov-file#mobiscroll-angular-demos).

To see this example live, check it out on our [demo page](https://demo.mobiscroll.com/angular/scheduler/resource-filtering-in-header#).

## Demo description

The header of the scheduler is a canvas and an opportunity for customization. You can add custom components and enable new interaction in context.

Such an example would be a custom filter block created with the help of a segmented control and placed between the standard UI components, which are:

- **Navigation component** - `&lt;mbsc-calendar-nav&gt;&lt;/mbsc-calendar-nav>`. Use the `.md-header-filter-controls` CSS class for custom overrides.
- **Today button** - `&lt;mbsc-calendar-today&gt;&lt;/mbsc-calendar-today>`. Use the `.md-header-filter-today` CSS class for custom overrides.
- **Previous month button** - `&lt;mbsc-calendar-prev&gt;&lt;/mbsc-calendar-prev>`. Use the `.md-header-filter-prev` CSS class for custom overrides.
- **Next month button** - `&lt;mbsc-calendar-next&gt;&lt;/mbsc-calendar-next>`. Use the `.md-header-filter-next` CSS class for custom overrides.

For changing the order the controls are laid out, you only need to set up the `headerTemplate`.

**Overriding the order for specific themes**

For a custom order on a theme to theme basis, you will need to use a little CSS. [Flex layout](https://css-tricks.com/snippets/css/a-guide-to-flexbox/) makes reordering easy. It's just a matter of setting the order in CSS. For material use the `.mbsc-material`, for windows the `.mbsc-windows` prefix and for iOS it is `.mbsc-ios` class. Eg.:

```css
.mbsc-material .mds-header-filter-prev { order: 1; }
.mbsc-material .mds-header-filter-next { order: 2; }
.mbsc-material .mds-header-filter { order: 3; }
.mbsc-material .mds-header-filter-today { order: 4; }
```

- **Want to style and reorder the header?** [Take a look at the previous example &#8594;](https://demo.mobiscroll.com/angular/scheduler/customizing-header#)

## Related demos

- [Take a look at the previous example &#8594;](https://demo.mobiscroll.com/angular/scheduler/customizing-header#)

## Implementation instructions

- Use `view: { scheduler: { type: 'week' } }`. Set `clickToCreate: false`, `dragToCreate: false`, `dragToMove: true`, and `dragToResize: true`.
- Define the three people as an array of objects with `id`, `name`, `color`, and `img`: `1` Barry (`#328e39`, `https://img.mobiscroll.com/demos/m1.png`), `2` Hortense (`#00aabb`, `https://img.mobiscroll.com/demos/f1.png`), and `3` Carl (`#ea72c0`, `https://img.mobiscroll.com/demos/m2.png`). Don't pass the array to the `resources` option, otherwise the scheduler shows separate columns for each person. Here the people are only used for the filter and the colors.
- The demo loads its events once, as JSON, from `https://node.mobiscroll.com/trial/custom-events/`. The answer is an array of events. Each event has a `participant` field, the id of the person. Set the `color` of each event to the color of its person. Keep the whole array, and give the calendar only the events of the selected people. At the start this is only Barry.
- Call `HttpClient.get(url)` in `ngOnInit`. When the events arrive, set the field with all events and the field with the filtered ones, which is bound to `[data]`, and call `markForCheck()` of the `ChangeDetectorRef`, so that the calendar shows them. Keep the `id`s of the selected people in an array, `[1]` at the start.
- Build the header in an `ng-template` inside `<mbsc-eventcalendar>`, and pass its reference to `[headerTemplate]`. In this order: an `mbsc-calendar-nav`, a `div` with the classes `mds-header-filter` and `mbsc-flex-1-0`, then an `mbsc-calendar-prev`, an `mbsc-calendar-today`, and an `mbsc-calendar-next`. In the `div`, an `mbsc-segmented-group` with `select="multiple"` and `[(ngModel)]` on the array of the selected `id`s (import `FormsModule`) holds one `mbsc-segmented` for each person, with `[value]="res.id"`, `[class]="'mds-header-filter-' + res.id"`, and the picture and the name as its content.
- In `(change)` of the group, filter the events again, and show the message with the `toast()` method of the `Notifications` service (add it to the `providers` of the component). `target.value` of the event is the `id` (a text, make it a number) and `target.checked` the new state.
- Give the parts of the header their classes: `mds-header-filter-nav`, `mds-header-filter-prev`, `mds-header-filter-today`, and `mds-header-filter-next`.
- The picture has the class `mds-header-filter-img` and the name `mds-header-filter-name`. The CSS of the filter: `.mds-header-filter-nav { width: 180px; }`, `.mds-header-filter-img { width: 25px; }`, `.mds-header-filter-name { margin-inline-start: 10px; }`, and `.mds-header-filter .mbsc-segmented { max-width: 400px; margin: 0 auto; }`. Without the sizes, the pictures are much larger and the header is much higher.
- Each selected option has the color of its person: `.mds-header-filter .mbsc-segmented-button.mbsc-selected { color: #fff; }`, and on `.mds-header-filter-1` three CSS variables: `--mbsc-segmented-selected-color: #328e39`, which the iOS theme uses, and `--mbsc-segmented-selected-bg-color: #328e39` and `--mbsc-segmented-selected-text-color: #fff`, which the Material and Windows themes use. `.mds-header-filter-2` has the same with `#00aabb`, and `.mds-header-filter-3` with `#ea72c0`.
- In the Material theme, the demo puts the arrows next to the title and the `Today` button at the right end: `.mbsc-material .mds-header-filter-prev { order: 1; }`, `.mbsc-material .mds-header-filter-next { order: 2; }`, `.mbsc-material .mds-header-filter { order: 3; }`, and `.mbsc-material .mds-header-filter-today { order: 4; }`.
- Set `encapsulation: ViewEncapsulation.None` on the component, so that the CSS reaches the elements of the calendar.
- The calendar fills the height that it gets and scrolls inside it. Give the element around the calendar a height, for example `height: 100%` on it and on every element around it up to the page. Without a height, the calendar is as tall as its content, and the page scrolls.

## What this demo shows

- A desktop weekly scheduler layout with a week strip at the top, an all-day row below it, a scheduler time grid for the selected week, and a filter in the header.
- **Header layout** The month and year are on the left; clicking them opens date navigation. The segmented resource filter is in the center. In the iOS and Windows themes, the previous and next arrows with a `Today` button between them are on the right. In the Material theme, the arrows follow the month and year, and only the `Today` button is on the right. The arrows move between weeks, and `Today` jumps back to the current date.
- **Resource filter** The segmented control contains three options, `Barry`, `Hortense`, and `Carl`, each with an avatar before the name. Several can be selected at the same time, and at the start only `Barry` is.
- **Resource filtering** Selecting a person adds their events to the scheduler, and clicking the option again hides them. A toast message says what happened, such as `Showing Hortense events` or `Hiding Barry events`. When nobody is selected, the scheduler is empty.
- **Color coding** `Barry`'s option and events use green, `Hortense` uses blue, and `Carl` uses pink, so the active filter and the visible events stay visually aligned.
- **Week view** The strip below the header displays the days of the selected week, Sunday to Saturday, with the current date highlighted: by a blue circle in the iOS and Material themes, by a bold number and a blue line above the day in the Windows theme.
- **All-day events** All-day events appear in a dedicated row above the time grid.
- **Time grid** The scheduler grid shows all hours of the selected week. When the height of the scheduler is limited, the grid scrolls vertically, and the strip and the all-day row stay in place.
- **Timed events** Timed events are displayed in the weekly scheduler grid as colored cards with the event title and, below it, the exact start and end time. In the iOS and Windows themes, a card is a light shade of its color, with a stripe in the full color on the left. In the Material theme, the whole card has the full color. The title is bold only in the iOS theme.
- **Event overlapping** If events overlap, the scheduler places them side by side without hiding any of them or causing other conflicts.
- **Current time** A blue current-time line appears across the time grid, with a small blue dot at the start of the current day.
- **Hover behavior** Hovering over the time grid shows a time indicator that follows the cursor in 15-minute increments.
- **Event interaction** Hovering over events highlights them and shows resize handles for changing their duration. Events can be dragged to another time or day. New events cannot be created.
- **Event selection** Clicking an event selects and highlights it.

## Best for

- **Resource-specific planning** Viewing one person's schedule at a time without leaving the scheduler view.
- **Team calendars with simple filtering** Switching between a small set of people or resources from a compact header control.
- **Color-coded resource views** Making it easy to distinguish which events belong to which resource.
- **Operational dashboards** Internal scheduling tools where users need quick filtering.
- **Custom scheduler toolbars** Cases where the standard header needs extra controls without moving filtering outside the scheduler.
