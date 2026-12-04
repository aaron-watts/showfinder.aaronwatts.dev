'use strict';

document.addEventListener('DOMContentLoaded', function(evt) {
  const search = new Search();
  const show = new Show();
  show.init();
  const app = new App();
  const form = document.querySelector('form#_search');

  document.addEventListener('click', async function (evt) {
    if (evt.target.closest('a') && evt.target.closest('a').matches('[data-link]')) {
      evt.preventDefault();

      app.toggleLoading();

      const anchor = evt.target.closest('a');
      const urlParts = anchor.href.split('/');
      const path = urlParts[urlParts.length - 1];

      switch (anchor.href.includes('show')) {
        case true:
          if (path !== show.showId) {
            const result = await show.getShow(path);
            if (result !== null) {
              show.populateShow();
              const season = show.populateSelect();
              show.populateTable(season);
            }
          }
          app.navigate('show');
          break;
        default:
          app.navigate(path);
      }

    }
  });

  form.addEventListener('submit', async function(evt) {
    evt.preventDefault();
    app.toggleLoading();
    const q = this.q.value;
    if (q.length) {
      const result = await search.handleSearch(q);
      if (result === null) return;
      this.q.value = '';
      this.q.blur();
      app.navigate('search');
    }

  })
});

class App {
  constructor() {
    this.loading = document.querySelector('div#loading');
    this.pages = {
      'home': document.querySelector('div#home'),
      'search': document.querySelector('div#search'),
      'show': document.querySelector('div#show')
    };
  }

  navigate(page) {
    this.toggleLoading();
    for (const pageKey in this.pages) {
      if (page !== pageKey) {
        this.pages[pageKey].classList.add('hidden');
      } else {
        this.pages[pageKey].classList.remove('hidden');
      }
    }
  }

  toggleLoading() {
    this.loading.classList.toggle('hidden');
  }
}

class Show {
  constructor() {
    this.showElem = document.querySelector('div#show');
    this.showId;
    this.show;
    this.episodes = {};
    this.showUrl = 'https://api.tvmaze.com/shows/';
    this.noImage = 'https://static.tvmaze.com/images/no-img/no-img-portrait-text.png';
    this.spoiler = this.showElem.querySelector('details.show--spoiler');
    this.episodeSelect = this.showElem.querySelector('select#season');
    this.table = this.showElem.querySelector('table.show--episodes');
  }

  init() {
    this.episodeSelect.addEventListener('change', evt => {
      this.populateTable(evt.target.value);
    });
  }

  async getShow(id) {
    try {
      const response = await fetch(`${this.showUrl}${id}?embed=episodes`);
      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }
      const show = await response.json();
  
      this.show = show;
      this.showId = id;
      
      Object.keys(this.episodes).forEach(key => delete this.episodes[key]);
      const episodes = this.show._embedded.episodes;
      
      if (episodes.length) {
        episodes.forEach(episode => {
          const season = episode.season;
          if (!(season in this.episodes)) {
            this.episodes[season] = [];
          }
          this.episodes[season].push(episode);
        });
      }
      
      return show;
    } catch (error) {
      console.log(error.message);
      return null;
    }
  }

  populateShow() {
    const title = this.showElem.querySelector('h2.show--header__title');
    const status = this.showElem.querySelector('p.show--header__status');
    const id = this.showElem.querySelector('p.show--header__id');
    const img = this.showElem.querySelector('img.show--header__img');

    title.textContent = this.show.name;
    status.textContent = this.show.status;
 
    const hasImg = this.show.image;
    if (hasImg) {
      img.src = this.show.image.medium;
      img.alt = this.show.name;
      img.parentNode.href = `?id=${this.show.id}#show`;
    } else {
      img.src = this.noImage;
      img.alt = 'No image available';
    }
    id.textContent = this.show.id;
  }

  populateSelect() {
    this.episodeSelect.querySelectorAll('option').forEach(option => option.remove());

    let firstSeason = null;
    const fragment = new DocumentFragment();

    for (const season in this.episodes) {
      if (firstSeason === null) firstSeason = season;
      const option = document.createElement('option');
      option.value = season;
      option.textContent = `Season ${season}`;
      fragment.appendChild(option);
    }

    this.episodeSelect.appendChild(fragment);

    return firstSeason;
  }

  populateTable(season) {
    if (this.table.tBodies[0].rows.length > 0) this.clearTable();

    for (const episode of this.episodes[season]) {
      const numSeason = parseInt(season) < 10 ? `0${season}` : `${season}`;
      const numEpisode = parseInt(episode.number) < 10 ? `0${episode.number}` : `${episode.number}`;
      const row = this.table.tBodies[0].insertRow(-1);
      const colNum = row.insertCell(0);
      const colTitle = row.insertCell(1);
      const colDate = row.insertCell(2);
      colNum.appendChild(document.createTextNode(`${numSeason}x${numEpisode}`));
      colTitle.appendChild(document.createTextNode(episode.name));
      colDate.appendChild(document.createTextNode(episode.airdate));
    }
  }

  clearTable() {
    this.table.tBodies[0].deleteRow(-1);
    if (this.table.tBodies[0].rows.length > 0) this.clearTable();
  }
}

class Search {
  constructor() {
    this.resultsElem = document.querySelector('div#search');
    this.userMsg = this.resultsElem.querySelector('p.search__summary');
    this.template = this.resultsElem.querySelector('#search__result');
    this.query;
    this.results;
    this.searchUrl = 'https://api.tvmaze.com/search/shows?q=';
    this.noImage = 'https://static.tvmaze.com/images/no-img/no-img-portrait-text.png';
  }

  async handleSearch(query) {
    if (!query.length) return;

    if (query === this.query) {
      return;
    }

    this.query = query;
    const results = await this.search(query);
    
    if (this.result !== null) {
      this.results = results;
      this.removeResults();
      this.userMsg.textContent = `Showing results for "${query}"`;
      this.populateResults();
    }

    return results;
  }

  populateResults() {
    this.results.forEach(result => {
      const clone = document.importNode(this.template.content, true);

      const title = clone.querySelector('h3.search__result--title > a');
      const id = clone.querySelector('p.search__result--id');
      const status = clone.querySelector('p.search__result--status');
      const img = clone.querySelector('img.search__result--img');

      title.textContent = result.show.name;
      title.href = `/show/${result.show.id}`;
      id.textContent = result.show.id;
      status.textContent = result.show.status;
      const hasImg = result.show.image;
      if (hasImg) {
        img.src = result.show.image.medium;
        img.alt = result.show.name;
        img.parentNode.href = `/show/${result.show.id}`;
      } else {
        img.src = this.noImage;
        img.alt = 'No image available';
      }

      this.resultsElem.appendChild(clone);
    });
  }

  removeResults() {
    const results = this.resultsElem.querySelectorAll('div.search__result');
    results.forEach(result => result.remove());
  }

  async search() {
    try {
      const response = await fetch(this.searchUrl + this.query);
      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }
      const results = await response.json();
      return results;
    } catch (error) {
      console.log(error.message);
      return null;
    }
  }
}
