<?php
require_once 'cors.php';
require_once 'db.php';

$user = requireSession();
$body = getBody();
$charId = (int)($body['character_id'] ?? 0);
$text = trim($body['text'] ?? '');

if (!$charId || !$text) fail('Invalid comment data');

$db = getDB();
$stmt = $db->prepare('INSERT INTO comments (character_id, user_id, body) VALUES (?,?,?)');
$stmt->bind_param('iis', $charId, $user['id'], $text);
$stmt->execute();

jsonOut([
    'id'         => $db->insert_id,
    'username'   => $user['username'],
    'nickname'   => $user['nickname'],
    'text'       => $text,
    'likes'      => 0,
    'dislikes'   => 0,
    'created_at' => date('Y-m-d H:i:s')
]);