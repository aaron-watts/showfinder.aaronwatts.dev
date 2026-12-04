'use strict';

document.addEventListener('DOMContentLoaded', function(_evt) {
  const q = new URLSearchParams(this.location.search).get('q');
  const searchSummary = document.querySelector('.search__summary');

  if (!q || !q.length) {
    console.log('no query');
    searchSummary.textContent = "Error: No search  query found!"
    return;
  }

  document.querySelector('title').textContent = `"${q}" | TV Show Finder`;
 
  const results = document.querySelector('.results');
  const template = document.querySelector('#result');
  const clone = document.importNode(template.content, true);

  const title = clone.querySelector('.result__title > a');
  title.textContent = 'title';
  title.href = '/';

  clone.querySelector('.result__id').textContent = '000';
  clone.querySelector('.result__status').textContent = 'Ended';

  const img = clone.querySelector('.result__img');
  img.alt = "No image found";

  results.appendChild(clone);
});
