<?php
require_once 'cors.php';
require_once 'db.php';

$_SESSION = [];
session_destroy();

jsonOut(['ok' => true]);
