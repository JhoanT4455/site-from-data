# site-from-data

[![test](https://github.com/JhoanT4455/site-from-data/actions/workflows/test.yml/badge.svg)](https://github.com/JhoanT4455/site-from-data/actions/workflows/test.yml)

One data file in, one fast page for a local business out. English or Spanish. JavaScript, no dependencies.

```bash
node src/cli.js examples/bakery.json examples/workshop.json
```

You get `dist/bakery/index.html` and `dist/workshop/index.html`. Each page is one file with no JavaScript and no request to another server.

## What is in every page

- A headline, services, address, opening hours and a WhatsApp button
- Structured data for search engines, from the same facts that the visitor reads
- A skip link, visible focus and enough contrast
- A layout that works from 320 pixels

## It stops when the data is wrong

```
examples/bakery.json: Fix the data first:
- phone needs the country code, for example +573001234567
- color is too light for white text
```

## Decisions

- **One source for each fact.** When the opening hours change, the page and the structured data change together.
- **All problems at once.** The owner answers one message, not five.
- **No template engine.** The page is small. A template string with an escape function is enough.

## Limits

- One layout. It is a start, not a design for every brand.
- One pair of opening hours per day. A lunch break needs a change in the code.
- It does not check if the address or the phone number is real.

The two businesses in `examples` are invented.
