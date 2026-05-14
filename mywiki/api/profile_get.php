<?php
require_once 'cors.php';
require_once 'db.php';

$username = trim($_GET['username'] ?? '');
if (!$username) fail('Missing username');

$db = getDB();

// Get User Info
$stmt = $db->prepare('SELECT id, username, nickname, bio, avatar FROM users WHERE username = ?');
$stmt->bind_param('s', $username);
$stmt->execute();
$user = $stmt->get_result()->fetch_assoc();

if (!$user) fail('User not found', 404);

// Get User's Characters
$uid = (int)$user['id'];
$stmtChar = $db->prepare('SELECT id, name, description, image FROM characters WHERE author_id = ? AND visibility = "public" ORDER BY created_at DESC');
$stmtChar->bind_param('i', $uid);
$stmtChar->execute();
$user['characters'] = $stmtChar->get_result()->fetch_all(MYSQLI_ASSOC);

jsonOut($user);