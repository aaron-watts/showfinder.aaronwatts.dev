<!DOCTYPE html>
<html lang="en">

<?php

$root = __DIR__ . DIRECTORY_SEPARATOR;

define('PARTIALS', $root . 'partials' . DIRECTORY_SEPARATOR);

?>

<?php include_once(PARTIALS . 'head.php') ?>

<body>

<?php include_once(PARTIALS . 'header.php') ?>

  <main>
    <h2>Follow your shows with iCal and Github Actions</h2>
    
    <p>Clone the repo: <a href="https://github.com/aaron-watts/tv.aaronwatts.dev/">https://github.com/aaron-watts/tv.aaronwatts.dev/</a></p>

    <p class="notice">NOTE: requires some (very basic) knowledge of Github and Python</p>
  </main>

<?php include_once(PARTIALS . 'footer.php') ?>

</body>
</html>
