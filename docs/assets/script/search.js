'use strict';

document.addEventListener('DOMContentLoaded', function(evt) {
  const q = new URLSearchParams(window.location.search).get('q');
  console.log(q);
});
