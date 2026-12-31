To download and run this example locally, please follow the instructions [in the readme file of the project](https://github.com/acidb/mobiscroll-demos-angular?tab=readme-ov-file#mobiscroll-angular-demos).

To see this example live, check it out on our [demo page](https://demo.mobiscroll.com/angular/forms/segmented#).

## Demo description

Use the segmented control to render multiple-choice lists with single or multiple select. Use it as tabs, as a compact multi-choice UI instead of a checklist and even as an alternative to radio buttons or a select.

Break the monotony of event add/edit forms by mixing it in with other inline fields.

- **Interested in add/edit screens for events?** [Check out how the segmented can be used in an event form →](https://demo.mobiscroll.com/angular/eventcalendar/create-read-update-delete-CRUD#)

## Related demos

- [Check out how the segmented can be used in an event form →](https://demo.mobiscroll.com/angular/eventcalendar/create-read-update-delete-CRUD#)

## Implementation instructions

- Build five form groups: elements with the `mbsc-form-group` class, each with a title in an element with the `mbsc-form-group-title` class and one segmented control under it.
- Put the form groups inside an `mbsc-page` component: it gives them and their titles the look of the theme. Import `MbscModule` and, for the binding below, `FormsModule`.
- Group the segments with `mbsc-segmented-group`; a segment is an `mbsc-segmented`: `<mbsc-segmented-group><mbsc-segmented value="day">Day</mbsc-segmented> ... </mbsc-segmented-group>`.
- `select="multiple"` on the group switches it from single-select (radio behavior) to multi-select (checkbox behavior).
- Individual segments carry a `value` to identify the selection: `day`, `week`, `month`, `year`.
- Initial selection is set per segment in the single-select groups: `<mbsc-segmented value="year" [checked]="true">Year</mbsc-segmented>`. The multiple-select group is bound to an array of values instead: `<mbsc-segmented-group select="multiple" [(ngModel)]="multi">` with the field `multi = ['mon', 'thu']`. In the same way, `[(ngModel)]` on a single-select group binds one value.
- Multiple segments can be selected at once only in a multi-select control. In the week, the second (Monday) and the fifth (Thursday) are selected at the start; the texts of the segments are S, M, T, W, T, F, S. In the disabled control the first segment, "Individual", is selected.
- `icon` renders an icon inside a segment, either before its text or, when the segment has no text, as an icon-only segment. The demo uses `material-star`, `material-explore`, and `material-system-update` with a text, and `fa-mail-reply`, `fa-retweet`, `star3` (selected), and `cogs` alone.
- Markup of the icons: `<mbsc-segmented value="featured" icon="material-star" [checked]="true">Featured</mbsc-segmented>`, and without a text: `<mbsc-segmented value="mail" icon="fa-mail-reply"></mbsc-segmented>`.
- `disabled` set on the group disables all of its segments at once: `<mbsc-segmented-group [disabled]="true">`. Set on a segment, it disables only that one, as Sunday and Saturday in the week: `<mbsc-segmented value="sun" [disabled]="true">S</mbsc-segmented>`.
- The same options apply whether the control is used standalone, as tabs, or mixed inline with other form fields — usage context does not change the available options.

## What this demo shows

- This demo shows segmented controls configured for single and multiple selection from predefined options, in five groups: "Single select", "Multiple select", "Text and Icon", "Icon", and "Disabled".
- **Single and multiple selection** "Day", "Week", "Month", and "Year" with one selected segment ("Year" at the start), and the days of a week, where several can be selected (Monday and Thursday at the start).
- **Segment content** Segments containing text, icons, or a combination of both ("Featured", "Explore", and "Updates" with an icon before the text).
- **Compact controls** Icon-only segments for space-efficient selections.
- **Control states** Clear visual feedback for selected and unselected segments, along with a disabled segmented control ("Individual", which is selected, "Team", and "Company").
- **Disabled segments** Two segments of the week, Sunday and Saturday, are disabled while the others can be selected.
- **Alternative input patterns** The single-select controls work like tabs, radio button groups, or select controls, the multiple-select one like a compact checklist.

## Best for

- **Short option sets** Letting users choose one item from a small group, such as a display mode, status, or preference.
- **Compact multiple choice** Letting users select several options without the vertical space required by a checklist.
- **View switching** Presenting a small set of tab-like views or modes in a single inline control.
- **Icon-based choices** Providing recognizable choices where horizontal space is limited.
- **Inline forms** Mixing concise choices with other fields in add and edit forms, including event forms.
