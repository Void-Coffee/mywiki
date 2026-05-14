<?php
require_once 'cors.php';
require_once 'db.php';
$user = requireSession();
$id = (int)(getBody()['character_id'] ?? 0);
$db = getDB();

$res = $db->query("SELECT 1 FROM likes WHERE character_id=$id AND user_id=".$user['id']);
if ($res->fetch_row()) {
    $db->query("DELETE FROM likes WHERE character_id=$id AND user_id=".$user['id']);
    $liked = false;
} else {
    $db->query("INSERT INTO likes (character_id, user_id) VALUES ($id, ".$user['id'].")");
    $liked = true;
}

$count = (int)$db->query("SELECT COUNT(*) FROM likes WHERE character_id=$id")->fetch_row()[0];
jsonOut(['liked' => $liked, 'count' => $count]);