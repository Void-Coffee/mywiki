<?php
require_once 'cors.php';
require_once 'db.php';

$nickname = trim($_GET['nickname'] ?? '');
if (!$nickname) fail('Missing nickname');

$db   = getDB();
$stmt = $db->prepare('SELECT id FROM users WHERE nickname = ?');
$stmt->execute([$nickname]);

jsonOut(['taken' => (bool)$stmt->fetch()]);
