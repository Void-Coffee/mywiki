<?php
require_once 'cors.php';
require_once 'db.php';

$user = requireSession();
$body = getBody();

$nickname = trim($body['nickname'] ?? '');

if (!$nickname) fail('Nickname is required');
if (strlen($nickname) < 2 || strlen($nickname) > 30) fail('Nickname must be 2–30 characters');
if (!preg_match('/^[\w\s\-\.]+$/u', $nickname)) fail('Nickname contains invalid characters');

$db = getDB();

// Check uniqueness
$stmt = $db->prepare('SELECT id FROM users WHERE nickname = ? AND id != ?');
$stmt->execute([$nickname, $user['id']]);
if ($stmt->fetch()) fail('Nickname already taken');

$db->prepare('UPDATE users SET nickname = ? WHERE id = ?')->execute([$nickname, $user['id']]);

// Update session
$_SESSION['user']['nickname'] = $nickname;

jsonOut(['ok' => true, 'nickname' => $nickname]);
