To download and run this example locally, please follow the instructions [in the readme file of the project](https://github.com/acidb/mobiscroll-demos-angular?tab=readme-ov-file#mobiscroll-angular-demos).

To see this example live, check it out on our [demo page](https://demo.mobiscroll.com/angular/forms/themes-ios-material-windows#).

## Demo description

Forms can be themed and customized. There are four levels of customization:

- Base themes: Choose between `iOS`, `Material` and `Windows`.
- Light or dark: Every theme has a `light` and `dark` variant. Setting the `themeVariant` to `'auto'` will switch based on system settings.
- Custom themes: Use the [theme builder](https://mobiscroll.com/themebuilder) to customize the colors and make it match your brand.
- Custom Sass and CSS: If you need further customization, the sky is the limit with Sass and CSS overrides.

You can also see the other form examples in another theme by changing the `theme` and `themeVariant` options.

## Implementation instructions

- `theme` selects the base theme: `'ios'`, `'material'`, `'windows'`, or `'auto'`, which chooses it based on the platform.
- `themeVariant` selects the light/dark variant: `'light'`, `'dark'`, or `'auto'`, which follows the OS/browser color-scheme preference instead of a fixed value.
- Both work as `'auto'` when they are not set. The demo sets neither, so its form follows the platform and the system.
- To set them for every component of the page, import the global function of the package, `import { setOptions } from '@mobiscroll/angular'`, and call it once, outside of the component class, with `{ theme: 'material', themeVariant: 'dark' }`. It is the same function that sets the locale.
- Every form component has the two options as inputs too: `<mbsc-input theme="windows" themeVariant="light" ...></mbsc-input>`. An input wins over the global option.
- To change the theme at runtime, call the global function again, with `{ theme: 'windows' }` or `{ themeVariant: 'light' }`: all the components on the page follow, except those that have the option as an input of their own.
- Put the fields into one element with the `mbsc-form-group` class. The button stands in an element with the `mbsc-button-group-block` class, which makes it as wide as the form.
- Put the form group inside an `mbsc-page` component: it gives the page the background and the font of the theme, and the group its look. Import `MbscModule` and, for the bindings, `FormsModule`.
- The text fields are `<mbsc-input label="Input field" placeholder="Input with label"></mbsc-input>` and `<mbsc-textarea label="Textarea" placeholder="Textarea with label"></mbsc-textarea>`. The dropdown is `<mbsc-dropdown label="Select" [(ngModel)]="sel">` with plain `<option>` children: `<option value="Opel">Opel</option>`, and the same for Renault, Citroen, and Lotus. The field `sel = 'Opel'` of the component selects the first one at the start.
- `<mbsc-switch label="Switch" [(ngModel)]="sw"></mbsc-switch>` and `<mbsc-checkbox label="Checkbox" [(ngModel)]="ch"></mbsc-checkbox>` are on at the start, with the fields `sw = true` and `ch = true`.
- The radio buttons are in an `<mbsc-radio-group [(ngModel)]="ra">`: `<mbsc-radio label="Radio 1" [value]="1"></mbsc-radio>` and `<mbsc-radio label="Radio 2" [value]="2"></mbsc-radio>`. The field `ra = 1` selects the first one.
- The rest are `<mbsc-stepper label="Stepper"></mbsc-stepper>`, `<mbsc-button>Button</mbsc-button>`, and an `<mbsc-segmented-group name="segmented-group">` with `<mbsc-segmented value="1">Segmented 1</mbsc-segmented>` and `<mbsc-segmented value="2">Segmented 2</mbsc-segmented>`.
- **Also possible, not in this demo: a custom theme.** Create it from a base theme, with the [theme builder](https://mobiscroll.com/themebuilder) (colors) or with the Sass function `mbsc-custom-theme`. A theme made with Sass has to be registered before you use it, with `createCustomTheme('my-theme', 'material')`. Pass its name as `theme`: a custom theme has no option of its own.
- Deeper customization beyond the three base themes and the light/dark variants is done with CSS overrides, not with an option.

## What this demo shows

- This demo shows one of each form component in a single form, so that a theme can be judged on all of them at once.
- **Component preview** From top to bottom: an input ("Input field"), a textarea ("Textarea"), a dropdown ("Select"), a switch ("Switch"), a checkbox ("Checkbox"), two radio buttons ("Radio 1" and "Radio 2"), a stepper ("Stepper"), a button ("Button") as wide as the form, and a segmented control with two options ("Segmented 1" and "Segmented 2").
- **Values at the start** "Opel" is selected in the dropdown, with "Renault", "Citroen", and "Lotus" as the other options. The switch and the checkbox are on, "Radio 1" is selected, and the stepper is at 0. The input and the textarea are empty, and none of the two segmented options is selected.
- **Theme** The demo sets no theme of its own, so the components choose it based on the platform: for example the `iOS` theme on an iPhone and on a Mac. The `theme` option sets one of the three base themes, `iOS`, `Material`, or `Windows`, for every platform.
- **Theme variant** The demo sets no variant either, so the form follows the light or dark setting of the system. The `themeVariant` option sets one of the two.
- **What a theme changes** The same markup looks different in each theme. The place of the labels is one example: in the iOS theme the label of a field stands in the same line, before the value. In the Material theme it stands inside the filled field and moves up when the field has a value, and in the Windows theme it stands above the field.

## Best for

- **Theme comparison**: Evaluating how form components look with the `iOS`, `Material`, and `Windows` base themes.
- **Light and dark mode previewing**: Checking how a form component setup looks across light and dark theme variants.
- **Branded form experiences**: Choosing the base theme and the variant that come closest to a product's visual style.
