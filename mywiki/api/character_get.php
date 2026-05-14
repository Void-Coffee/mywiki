<?php
require_once 'cors.php';
require_once 'db.php';

$id = (int)($_GET['id'] ?? 0);
$userId = $_SESSION['user']['id'] ?? null;
if (!$id) fail('Missing ID');

$db = getDB();

// 1. Basic Info
$stmt = $db->prepare('SELECT c.*, u.username AS author, u.nickname AS author_nickname FROM characters c JOIN users u ON u.id = c.author_id WHERE c.id = ?');
$stmt->bind_param('i', $id);
$stmt->execute();
$char = $stmt->get_result()->fetch_assoc();
if (!$char) fail('Not found', 404);

// 2. Sections, Tabs, Infobox, Gallery (Using simple queries for speed)
$char['sections'] = $db->query("SELECT title, content FROM sections WHERE character_id=$id ORDER BY sort_order")->fetch_all(MYSQLI_ASSOC);
$char['tabs'] = $db->query("SELECT title, content FROM tabs WHERE character_id=$id ORDER BY sort_order")->fetch_all(MYSQLI_ASSOC);
$char['infobox'] = $db->query("SELECT label, value FROM infobox_fields WHERE character_id=$id ORDER BY sort_order")->fetch_all(MYSQLI_ASSOC);
$res = $db->query("SELECT image FROM gallery WHERE character_id=$id ORDER BY sort_order");
$char['gallery'] = []; while($row = $res->fetch_assoc()) $char['gallery'][] = $row['image'];

// 3. Likes (Character level)
$char['likeCount'] = (int)$db->query("SELECT COUNT(*) FROM likes WHERE character_id=$id")->fetch_row()[0];
$char['likedByMe'] = $userId ? (bool)$db->query("SELECT 1 FROM likes WHERE character_id=$id AND user_id=$userId")->fetch_row() : false;

// 4. Comments (Fixes the "Empty Text" bug)
$commSql = "
    SELECT cm.id, cm.parent_id, cm.body AS text, cm.created_at, u.username, u.nickname,
    (SELECT COUNT(*) FROM comment_votes WHERE comment_id = cm.id AND vote = 1) as likes,
    (SELECT COUNT(*) FROM comment_votes WHERE comment_id = cm.id AND vote = -1) as dislikes
    FROM comments cm 
    JOIN users u ON u.id = cm.user_id 
    WHERE cm.character_id = ? AND (cm.parent_id IS NULL OR cm.parent_id = 0)
    ORDER BY cm.created_at ASC";

$stmt = $db->prepare($commSql);
$stmt->bind_param('i', $id);
$stmt->execute();
$char['comments'] = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

jsonOut($char);