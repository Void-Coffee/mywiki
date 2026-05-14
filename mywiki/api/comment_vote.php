<?php
require_once 'cors.php';
require_once 'db.php';

$user = requireSession();
$body = getBody();
$cid  = (int)($body['comment_id'] ?? 0);
$vote = (int)($body['vote'] ?? 0); // 1 or -1

if (!$cid || !in_array($vote, [1, -1])) fail('Invalid input');

$db = getDB();

// 1. Check if user already voted the SAME way
$stmt = $db->prepare('SELECT vote FROM comment_votes WHERE comment_id=? AND user_id=?');
$stmt->bind_param('ii', $cid, $user['id']);
$stmt->execute();
$existing = $stmt->get_result()->fetch_assoc();

if ($existing && (int)$existing['vote'] === $vote) {
    // Toggle off if clicking the same button
    $stmt = $db->prepare('DELETE FROM comment_votes WHERE comment_id=? AND user_id=?');
    $stmt->bind_param('ii', $cid, $user['id']);
    $stmt->execute();
} else {
    // Insert or update to new vote
    $stmt = $db->prepare('INSERT INTO comment_votes (comment_id, user_id, vote) VALUES (?,?,?) ON DUPLICATE KEY UPDATE vote=?');
    $stmt->bind_param('iiii', $cid, $user['id'], $vote, $vote);
    $stmt->execute();
}

// 2. Fetch fresh counts to return to UI
$lCount = (int)$db->query("SELECT COUNT(*) FROM comment_votes WHERE comment_id=$cid AND vote=1")->fetch_row()[0];
$dCount = (int)$db->query("SELECT COUNT(*) FROM comment_votes WHERE comment_id=$cid AND vote=-1")->fetch_row()[0];

// 3. Find current user's new vote status
$stmt = $db->prepare('SELECT vote FROM comment_votes WHERE comment_id=? AND user_id=?');
$stmt->bind_param('ii', $cid, $user['id']);
$stmt->execute();
$newVote = $stmt->get_result()->fetch_assoc();

jsonOut([
    'likes'    => $lCount,
    'dislikes' => $dCount,
    'myVote'   => $newVote ? (int)$newVote['vote'] : 0
]);