<?php
require_once 'cors.php';
require_once 'db.php';
$body = getBody();
$user = trim($body['username'] ?? '');
$pass = trim($body['password'] ?? '');

if (strlen($user) < 3 || strlen($pass) < 4) fail('Invalid input lengths');

$db = getDB();
$stmt = $db->prepare('SELECT id FROM users WHERE username = ?');
$stmt->bind_param('s', $user);
$stmt->execute();
if ($stmt->get_result()->fetch_assoc()) fail('Username taken');

$hash = password_hash($pass, PASSWORD_BCRYPT);
$stmt = $db->prepare('INSERT INTO users (username, password) VALUES (?, ?)');
$stmt->bind_param('ss', $user, $hash);
$stmt->execute();

jsonOut(['ok' => true]);