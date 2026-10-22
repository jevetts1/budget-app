# Budget

A monthly budget planner. You enter what you usually earn and spend each month, not individual transactions, and it shows where the money goes and how your savings grow.

- **Income and spending**: add, rename and remove rows. Each cost belongs to a group (Housing, Bills, Food, Transport, Other).
- **Pie chart**: monthly income split by group, saving, and what is left over.
- **Savings and investments**: each account has a starting balance, a monthly payment and an annual rate. Monthly payments count as outgoings in the budget. The chart projects the balance over 1 to 30 years against what you paid in.

Data is saved in the browser's local storage. Clearing site data resets it to the example budget.

## Run it

```sh
npm install
npm run dev
```

## Other commands

```sh
npm test         # unit tests for the budget and projection maths
npm run build    # type-check and build to dist/
npm run lint
```

## How the projection works

The rate is treated as an AER. It is converted to the monthly rate that compounds to it over 12 months. Each monthly payment goes in at the start of the month and earns that month's interest. For £250 a month at 8%, that gives about £128 interest in the first year, close to what a regular saver pays.

Investment growth uses the same maths at a fixed rate. Real returns vary year to year.
