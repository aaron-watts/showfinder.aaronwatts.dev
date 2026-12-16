'use strict';

document.addEventListener('DOMContentLoaded', async function(_evt) {
  const q = new URLSearchParams(this.location.search).get('q');
  const searchSummary = document.querySelector('.search__summary');
  const results = document.querySelector('.results');
  
  if (!q || !q.length) {
    console.log('no query');
    searchSummary.textContent = "Error: No search  query found!"
    return;
  }

  document.querySelector('title').textContent = `"${q}" | TV Show Finder`;
  document.querySelector('.search__summary').textContent = `Showing results for "${q}"`;

  const shows = await search(q);

  if (!shows) return;

  for (const show of shows) {
    const link = `/show/?id=${show.show.id}`;
    const template = document.querySelector('#result');
    const clone = document.importNode(template.content, true);

    const title = clone.querySelector('.result__title > a');
    title.textContent = show.show.name;
    title.href = link;

    clone.querySelector('.result__id').textContent = show.show.id;
    clone.querySelector('.result__status').textContent = show.show.status;

    const hasImg = show.show.image;
    const imgLink = clone.querySelector('.result__img--link');
    const img = imgLink.querySelector('img');

    if (hasImg) {
      img.src = show.show.image.medium;
      img.alt = show.show.name;
      imgLink.href = link;
    } else {
      img.src = 'https://static.tvmaze.com/images/no-img/no-img-portrait-text.png';
      img.alt = 'No image available';
    }

    results.appendChild(clone);
  }

  results.classList.remove('hidden');
});

function handleError(message) {
  const error = document.querySelector('#error');
  error.querySelector('.error__message').textContent = message;
  error.classList.remove('hidden');
}

async function search(q) {
  try {
    const response = await fetch('https://api.tvmaze.com/search/shows?q=' + q);
    
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    const results = await response.json();

    return results;
  } catch (error) {
    handleError(error.message);
    return false;
  }
}
