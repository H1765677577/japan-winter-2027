function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

for (const [period, place, hotel, nights, [photo, caption, source], mapQuery] of trip.stays) {
  const stop = element('li');
  stop.append(element('span', place), element('small', nights));
  document.querySelector('#route-list').append(stop);

  const stay = element('article', '', 'stay');
  stay.append(element('p', period + ' · ' + nights, 'meta'), element('h3', place), element('p', hotel));
  const figure = element('figure', '', 'stay-photo');
  const picture = element('img');
  picture.src = './photos/' + photo + '.webp';
  picture.alt = hotel + ' ' + caption;
  picture.loading = 'lazy';
  picture.decoding = 'async';

  const credit = element('a', '照片來源');
  credit.href = source;
  const photoCaption = element('figcaption', caption + ' · ');
  photoCaption.append(credit);
  figure.append(picture, photoCaption);

  const map = element('a', '在 Google Maps 查看', 'stay-map');
  map.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(mapQuery);
  map.setAttribute('aria-label', '在 Google Maps 查看 ' + hotel);
  stay.append(figure, map);
  document.querySelector('#stay-list').append(stay);
}

const renderedDays = trip.days.map((day) => {
  const article = element('article', '', 'day');
  const date = element('div', '', 'day-date');
  const time = element('time', day.date);
  time.dateTime = '2027-' + day.date.replace('/', '-');
  date.append(time, element('span', '週' + day.week));

  const body = element('div', '', 'day-body');
  const album = element('ul', '', 'day-photos');
  for (const [key, caption] of day.kids.photos) {
    const item = element('li');
    const figure = element('figure');
    const image = element('img');
    image.src = photoSources[key].image;
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    figure.append(image, element('figcaption', caption));
    item.append(figure);
    album.append(item);
  }

  const details = element('details', '', 'day-details');
  const flex = element('p', '', 'flex');
  flex.append(element('strong', '彈性安排'), document.createTextNode(day.flex));
  details.append(element('summary', '交通和備用行程'), element('p', day.text));
  if (day.rail) {
    const departures = element('ul');
    for (const departure of day.rail.departures) {
      departures.append(element('li', departure));
    }
    details.append(element('h4', day.rail.title), departures, element('p', day.rail.note));
  }
  details.append(flex);
  if (day.date === '01/31' || day.date === '02/09') details.open = true;
  body.append(element('p', day.place, 'meta'), element('h3', day.kids.title), element('p', day.kids.text, 'kid-copy'), album, details);
  article.append(date, body);
  document.querySelector('#day-list').append(article);
  return { article, area: day.area };
});

const filters = document.querySelectorAll('.filters button');
for (const button of filters) {
  button.addEventListener('click', () => {
    for (const item of filters) item.setAttribute('aria-pressed', String(item === button));
    let count = 0;
    for (const { article, area } of renderedDays) {
      article.hidden = button.dataset.area !== 'all' && button.dataset.area !== area;
      if (!article.hidden) count += 1;
    }
    document.querySelector('#filter-status').textContent = '顯示 ' + count + ' 天行程';
  });
}

for (const { title, note, links } of trip.bookings) {
  const item = element('article', '', 'booking');
  const sources = element('ul');
  for (const [label, href] of links) {
    const row = element('li');
    const link = element('a', label);
    link.href = href;
    row.append(link);
    sources.append(row);
  }
  item.append(element('h3', title), element('p', note), sources);
  document.querySelector('#book-list').append(item);
}

const credits = document.querySelector('#photo-credits');
for (const { label, source, author, license, licenseUrl, originalUrl } of Object.values(photoSources)) {
  const item = element('li');
  const photoLink = element('a', label);
  photoLink.href = source;
  item.append(photoLink);
  if (licenseUrl) {
    const licenseLink = element('a', license);
    licenseLink.href = licenseUrl;
    item.append(document.createTextNode(' · ' + author + ' · '), licenseLink);
  }
  if (originalUrl) {
    const original = element('a', 'Flickr 原照');
    original.href = originalUrl;
    item.append(document.createTextNode(' · '), original);
  }
  credits.append(item);
}

const updated = document.querySelector('#updated');
updated.dateTime = trip.updated;
updated.textContent = trip.updated.replaceAll('-', '/');
