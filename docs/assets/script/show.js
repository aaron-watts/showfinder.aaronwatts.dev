'use strict';

document.addEventListener('DOMContentLoaded', async function(_evt) {
  setBackNavigation();
  const id = new URLSearchParams(this.location.search).get('id');
  const showElem = document.querySelector('.show');

  const show = await fetchShow(id);

  if (!fetchShow) return;

  const { firstSeason, bySeason } = getSeasons(show._embedded.episodes);

  document.querySelector('title').textContent = `${show.name} | TV Show Finder`
  
  showElem.querySelector('.show__header--title').textContent = show.name;
  showElem.querySelector('.show__header--id').textContent = show.id;
  showElem.querySelector('.show__header--status').textContent = show.status;

  const hasImg = show.image;
  const img = showElem.querySelector('.show__img');

  if (hasImg) {
    img.src = show.image.medium;
    img.alt = show.name;
  } else {
    img.src = 'https://static.tvmaze.com/images/no-img/no-img-portrait-text.png';
    img.alt = 'No image available'; 
  }

  const form = showElem.querySelector('#show__spoiler--season');
  populateSelect(form.season, bySeason);

  const table = showElem.querySelector('#show__spoiler--table');
  updateTable(table, firstSeason, bySeason[firstSeason]);

  form.addEventListener('change', function(evt) {
    const season = evt.target.value;
    clearTable(table);
    updateTable(table, season, bySeason[season]);
  });

  showElem.classList.remove('hidden');
});

function referrerIsValid(referrer) {
  if (referrer.length === null) return false;
  const isSameHost = referrer.host === location.host;
  const hasQuery = referrer.searchParams.has('q');
  return isSameHost && hasQuery;
}

function setBackNavigation() {
  const back = document.querySelector('#back > a');

  try {
    const referrer = new URL(document.referrer);
    if (referrerIsValid(referrer)) {
      back.href = 'javascript:history.back()';
      back.textContent = 'Back to search results';
    } else throw new Error('Invalid Referrer!');
  } catch (_error) {
    back.href = '/';
    back.textContent = 'Back to home page';
  }
}

function handleError(message) {
  const error = document.querySelector('#error');
  error.querySelector('.error__message').textContent = message;
  error.classList.remove('hidden');
}

async function fetchShow(id) {
  try {
    const response = await fetch(
      'https://api.tvmaze.com/shows/' + id + '?embed=episodes'
    );

    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    const show = await response.json();

    return show;
  } catch (error) {
    handleError(error.message);
    return false;
  }
}

function getSeasons(episodes) {
  const bySeason = {};
  let firstSeason;

  if (episodes.length) {
    for (const episode of episodes) {
      const season = episode.season;
      
      if (!firstSeason) firstSeason = season;

      if (!(season in bySeason)) bySeason[season] = [];

      bySeason[season].push(episode);
    }
  }

  return { firstSeason, bySeason };
}

function populateSelect(select, bySeason) {
  const fragment = new DocumentFragment();

  for (const season in bySeason) {
    const option = document.createElement('option');
    option.value = season;
    option.textContent = `Season ${season}`;
    fragment.appendChild(option);
  }

  select.appendChild(fragment);
}

function updateTable(table, season, episodes) {
  const numSeason = parseInt(season) < 10 ? `0${season}` : `${season}`;
  
  for (const episode of episodes) {
    const numEpisode = parseInt(episode.number) < 10 ? `0${episode.number}` : `${episode.number}`;

    const row = table.tBodies[0].insertRow(-1);
    const colNum = row.insertCell(0);
    const colTitle = row.insertCell(1);
    const colDate = row.insertCell(2);

    colNum.appendChild(document.createTextNode(`${numSeason}x${numEpisode}`));
    colTitle.appendChild(document.createTextNode(episode.name));
    colDate.appendChild(document.createTextNode(episode.airdate));
  }
}

function clearTable(table) {
  table.tBodies[0].deleteRow(-1);

  if (table.tBodies[0].rows.length > 0) clearTable(table);
}
