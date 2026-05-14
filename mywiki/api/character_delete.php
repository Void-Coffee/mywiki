<?php
require_once 'cors.php';
require_once 'db.php';

$user = requireSession();
$id   = (int)(getBody()['id'] ?? 0);

if (!$id) fail('Missing id');

$db   = getDB();
$stmt = $db->prepare('SELECT author_id FROM characters WHERE id = ?');
$stmt->execute([$id]);
$char = $stmt->fetch();

if (!$char) fail('Not found', 404);
if ((int)$char['author_id'] !== $user['id']) fail('Not your character', 403);

$db->prepare('DELETE FROM characters WHERE id = ?')->execute([$id]);

jsonOut(['ok' => true]);
