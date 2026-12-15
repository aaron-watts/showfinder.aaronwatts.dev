<!DOCTYPE html>
<html lang="en">

<?php

$root = dirname(__DIR__) . DIRECTORY_SEPARATOR;

define('PARTIALS', $root . 'partials' . DIRECTORY_SEPARATOR);

?>

<?php include_once(PARTIALS . 'head.php') ?>

<body>

<?php include_once(PARTIALS . 'header.php') ?>

  <main>
    <p class="search__summary">Showing results for</p>

    <div class="results noscript hidden">
      <template id="result">
        <div class="result">
          <div class="result__info">
            <h3 class="result__title"><a></a></h3>
            <p class="result__id"></p>
            <p class="result__status"></p>
          </div>
          <a class="result__img--link"><img src="" alt=""></a>
        </div>
      </template>
    </div>
  </main>

<?php include_once("../partials/error.php") ?>

<?php include_once("../partials/noscript.php") ?>

<?php include_once(PARTIALS . 'footer.php') ?>

<script src="/assets/script/search.js"></script>

</body>

</html>
