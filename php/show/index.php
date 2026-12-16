<!DOCTYPE html>
<html lang="en">

<?php

$root = dirname(__DIR__) . DIRECTORY_SEPARATOR;

define('PARTIALS', $root . 'partials' . DIRECTORY_SEPARATOR);

?>

<?php include_once(PARTIALS . "head.php") ?>

<body>

<?php include_once(PARTIALS . "header.php") ?>

  <main>
    <p id="back"><a href="">Back to search results</a></p>

    <div class="show noscript hidden">
      <div class="show__header">
        <div>
          <h2 class="show__header--title"></h2>
          <p class="show__header--id"></p>
          <p class="show__header--status"></p>
        </div>
        <img class="show__img" src="" alt="">
      </div>

      <details class="show__spoiler">
        <summary>Episodes</summary>

        <form id="show__spoiler--season">
          <select name="season"></select>
        </form>

        <table id="show__spoiler--table">
          <thead>
            <tr>
              <th>#</th>
              <th>Title</th>
              <th>AirDate</th>
            </tr>
          </thead>
          <tbody></tbody>
        </table>
      </details>
    </div>    
  </main>

<?php include_once(PARTIALS . "error.php") ?>

<?php include_once(PARTIALS . "noscript.php") ?>

<?php include_once(PARTIALS . "footer.php") ?>

<script src="/assets/script/show.js"></script>

</body>

</html>
