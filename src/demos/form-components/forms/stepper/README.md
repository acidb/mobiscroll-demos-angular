To download and run this example locally, please follow the instructions [in the readme file of the project](https://github.com/acidb/mobiscroll-demos-angular?tab=readme-ov-file#mobiscroll-angular-demos).

To see this example live, check it out on our [demo page](https://demo.mobiscroll.com/angular/forms/stepper#).

## Demo description

Use the stepper to enable controlled increasing and decreasing of values. Configure the steps with the `step` option; the value can also be typed into the input.

## Implementation instructions

- `min` sets the lowest selectable value (`0` by default); the decrement button disables automatically once the value reaches it. The Adults stepper has `min: 1`, the other two keep the default.
- `max` sets the highest selectable value (`100` by default); the increment button disables automatically once the value reaches it. It is `15` for Adults and Children, and `10` for Infant.
- `step` sets the amount of one change. The demo doesn't set it, so it is `1`.
- The demo sets no starting value, so each stepper starts at its `min`: the Adults stepper at `1`, the other two at `0`. It doesn't read a value either. To do both, use a reactive form: the field `guests = new FormGroup({ adults: new FormControl(2), children: new FormControl(0), infants: new FormControl(0) })` of the component, `[formGroup]="guests"` on the element around the steppers, and `formControlName="adults"` on the Adults stepper, in the same way on the others. `guests.value.adults` is the current value, and `guests.controls.adults.setValue(3)` changes it. Import `ReactiveFormsModule`.
- `label` sets the title text shown before the stepper.
- `description` sets secondary helper text shown under the label.
- `inputPosition` controls where the numeric value/input sits relative to the increment/decrement buttons: the default `'center'` places it between them (Adults), `'start'` before both (Children and Infant), and `'end'` after both.
- Manual entry into the value field needs no option — the current value renders as an editable input, not just a static number.
- Markup of the steppers: `<mbsc-stepper label="Adults" description="From 14 years" [min]="1" [max]="15"></mbsc-stepper>` and `<mbsc-stepper label="Children" description="2-14 years" [max]="15" inputPosition="start"></mbsc-stepper>`. Import `MbscModule`.
- Multiple independent steppers (Adults, Children, Infant) are separate component instances grouped in one element with the `mbsc-form-group` class, under an `mbsc-form-group-title` ("Passengers"), inside an `mbsc-page` — each keeps its own `min`/`max`/value state. The `mbsc-page` gives the group and its title the look of the theme.

## What this demo shows

- This demo shows a stepper example where the user can increase or decrease numeric values with dedicated stepper buttons.
- **Manual entry** The value of each stepper is an input field, so it can also be typed. When the user leaves the field, a value outside the limits becomes the nearest allowed one: 99 becomes 15 for the adults.
- **Configurable increments** Each click changes the value by 1, the default of the `step` option, which sets the amount.
- **Multiple categories** Separate steppers for the number of adults ("Adults", "From 14 years"), children ("Children", "2-14 years"), and infants ("Infant", "0-2 years").
- **Current value** The selected value is displayed alongside the increment and decrement controls: 1 adult, 0 children and 0 infants at the start.
- **Layouts** The value and stepper buttons in two layouts: between the two buttons for the adults, before both buttons for the children and the infants.
- **Minimum value** The decrement button is disabled when the configured minimum value is reached, as in all three steppers at the start. In the same way, the increment button is disabled at the maximum: 15 adults, 15 children, 10 infants.

## Best for

- **Guest selectors** Set the number of adults, children, and infants in booking or reservation forms.
- **Product quantities** Adjust item counts in shopping carts and order forms.
- **Bounded numeric settings** Change values that must stay within a defined minimum and maximum.
- **Increment-based values** Select quantities that change in fixed steps, such as duration, capacity, or units: by 1 as here, or by another amount with the `step` option.
- **Compact forms** Provide quick numeric adjustments without requiring keyboard input.
