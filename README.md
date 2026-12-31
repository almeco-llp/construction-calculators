# Construction calculators

Six free calculators for engineers and contractors. Metric and US units. Plain HTML and one JavaScript file, no libraries, no tracking.

**Open them:** https://almeco-llp.github.io/construction-calculators/

| Calculator | What it answers |
|---|---|
| [Excavation and trucks](https://almeco-llp.github.io/construction-calculators/excavation-truck-calculator/) | How many truck trips, with slopes, backfill, swell and the weight limit |
| [Rebar weight](https://almeco-llp.github.io/construction-calculators/rebar-weight-calculator/) | Weight for up to six bar sizes, with laps and waste |
| [Concrete order](https://almeco-llp.github.io/construction-calculators/concrete-order-calculator/) | The order, the number of mixer trucks and the last load |
| [Dew point](https://almeco-llp.github.io/construction-calculators/dew-point-calculator/) | Can you paint or coat this surface now |
| [Discount and profit](https://almeco-llp.github.io/construction-calculators/discount-profit-calculator/) | How much of the profit goes with a discount |
| [Asphalt tonnage](https://almeco-llp.github.io/construction-calculators/asphalt-tonnage-calculator/) | Tonnes for a layer, and the real thickness from the delivery tickets |

## Use the formulas in your own code

All formulas are pure functions in `assets/calc.js`. Input and output are in metres and kilograms.

```js
require('./assets/calc.js');
ALMECO.bar(0.012, 100, 6, 0).kg;      // 532.7 kg: 100 bars of 12 mm, 6 m each
ALMECO.dew(18, 78);                   // 14.1 °C
ALMECO.price({price: 235000, cost: 216169, disc: 0.05}).left;  // 7081
```

## Test

`python3 test.py` calculates everything a second time in Python with other methods and compares 14,000 random cases. It needs Python 3 and Node.

## Limits

The result supports your own check. It does not replace the design, the standard or the decision of the engineer on site. The slope in the excavation calculator is only a number for the volume, not a safe slope.

## Licence

Code: MIT. Fonts, parts of Lora and Source Sans 3 under new names: SIL Open Font License, see `assets/fonts/OFL.txt`.

Made by [ALMECO LLP](https://almeco.kz), Almaty. Mistakes and ideas: info@almeco.kz or an issue here. Excel tools for estimates, inspection plans and site calculations are in the [ALMECO shop](https://almeco.gumroad.com/).
