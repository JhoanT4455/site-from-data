const escape = (value) => String(value).replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const words = {
  en: { skip: 'Skip to content', services: 'Services', hours: 'Opening hours', visit: 'Visit us', write: 'Write on WhatsApp', closed: 'Closed', days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] },
  es: { skip: 'Ir al contenido', services: 'Servicios', hours: 'Horario', visit: 'Visítanos', write: 'Escribir por WhatsApp', closed: 'Cerrado', days: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'] },
};
const schemaDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const weekFromMonday = [1, 2, 3, 4, 5, 6, 0];

export function findProblems(data) {
  const problems = [];
  for (const key of ['name', 'headline', 'intro', 'phone', 'street', 'city', 'country', 'url']) {
    if (!data[key]) problems.push(`${key} is missing`);
  }
  if (!words[data.language]) problems.push('language must be en or es');
  if (data.phone && !/^\+\d{8,15}$/.test(data.phone)) problems.push('phone needs the country code, for example +573001234567');
  if (data.color && !/^#[0-9a-f]{6}$/i.test(data.color)) problems.push('color must look like #0b7560');
  else if (contrastWithWhite(data.color ?? '#0b5c4a') < 4.5) problems.push('color is too light for white text');
  if (!data.services?.length) problems.push('services is empty');
  data.services?.forEach((s, i) => { if (!s.name || !s.text) problems.push(`service ${i + 1} needs a name and a text`); });
  return problems;
}

export function contrastWithWhite(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}

export function render(data) {
  const problems = findProblems(data);
  if (problems.length) throw new Error(`Fix the data first:\n- ${problems.join('\n- ')}`);
  const t = words[data.language];
  const hours = data.hours ?? {};
  const open = weekFromMonday.filter((day) => hours[day]);
  const chat = `https://wa.me/${data.phone.slice(1)}`;
  const schema = {
    '@context': 'https://schema.org',
    '@type': data.type ?? 'LocalBusiness',
    name: data.name,
    url: data.url,
    telephone: data.phone,
    address: { '@type': 'PostalAddress', streetAddress: data.street, addressLocality: data.city, addressCountry: data.country },
    ...(open.length && {
      openingHoursSpecification: open.map((day) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: schemaDays[day], opens: hours[day][0], closes: hours[day][1] })),
    }),
  };
  // "<" is escaped so that no text in the data can close the script tag.
  const json = JSON.stringify(schema).replaceAll('<', '\\u003c');
  const e = Object.fromEntries(Object.entries(data).filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, escape(v)]));

  return `<!doctype html>
<html lang="${data.language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e.name} | ${e.headline}</title>
<meta name="description" content="${e.intro}">
<link rel="canonical" href="${e.url}">
<script type="application/ld+json">${json}</script>
<style>
:root { --brand: ${data.color ?? '#0b5c4a'}; }
* { box-sizing: border-box; }
body { margin: 0; font: 1.125rem/1.55 system-ui, sans-serif; color: #17211e; background: #fff; }
.wrap { width: min(68rem, 100% - 2.5rem); margin-inline: auto; }
.skip { position: absolute; left: -99rem; }
.skip:focus { left: 1rem; top: 1rem; padding: .6rem 1rem; background: #fff; color: #000; }
header { background: var(--brand); color: #fff; padding: clamp(3rem, 9vw, 6.5rem) 0; }
.name { margin: 0 0 1rem; font-weight: 600; }
h1 { margin: 0; max-width: 18ch; font-size: clamp(2.1rem, 6vw, 4rem); line-height: 1.08; text-wrap: balance; }
header p:not(.name) { max-width: 52ch; }
h2 { font-size: 1.6rem; line-height: 1.2; }
section { padding: 2.5rem 0; }
.button { display: inline-block; margin-top: .75rem; padding: .85rem 1.4rem; border-radius: .5rem; background: #fff; color: var(--brand); font-weight: 600; text-decoration: none; }
a:focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
.services { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(16rem, 100%), 1fr)); gap: 1.5rem 2.5rem; padding: 0; list-style: none; }
.services h3 { margin: 0; font-size: 1.2rem; }
.services p { margin: .35rem 0 0; }
.visit { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(18rem, 100%), 1fr)); gap: 2rem; }
dl { display: grid; grid-template-columns: max-content 1fr; gap: .3rem 1.5rem; margin: 0; }
dd { margin: 0; font-variant-numeric: tabular-nums; }
</style>
</head>
<body>
<a class="skip" href="#main">${t.skip}</a>
<header><div class="wrap">
<p class="name">${e.name}</p>
<h1>${e.headline}</h1>
<p>${e.intro}</p>
<a class="button" href="${chat}">${t.write}</a>
</div></header>
<main id="main" class="wrap">
<section aria-labelledby="services"><h2 id="services">${t.services}</h2>
<ul class="services">
${data.services.map((s) => `<li><h3>${escape(s.name)}</h3><p>${escape(s.text)}</p></li>`).join('\n')}
</ul></section>
<section class="visit">
<div><h2>${t.visit}</h2><address>${e.street}<br>${e.city}</address><p><a href="tel:${data.phone}">${data.phone}</a></p></div>
${open.length ? `<div><h2>${t.hours}</h2><dl>
${weekFromMonday.map((day) => `<dt>${t.days[day]}</dt><dd>${hours[day] ? hours[day].map(escape).join(' - ') : t.closed}</dd>`).join('\n')}
</dl></div>` : ''}
</section>
</main>
</body>
</html>
`;
}
