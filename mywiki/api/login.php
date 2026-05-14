<?php
require_once 'cors.php';
require_once 'db.php';
$body = getBody();
$username = trim($body['username'] ?? '');
$password = trim($body['password'] ?? '');

$db = getDB();
$stmt = $db->prepare('SELECT id, username, password, nickname FROM users WHERE username = ?');
$stmt->bind_param('s', $username);
$stmt->execute();
$user = $stmt->get_result()->fetch_assoc();

if (!$user || !password_verify($password, $user['password'])) fail('Invalid credentials', 401);

$_SESSION['user'] = ['id' => (int)$user['id'], 'username' => $user['username'], 'nickname' => $user['nickname']];
jsonOut($_SESSION['user']);