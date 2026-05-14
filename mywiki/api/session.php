<?php
require_once 'cors.php';
require_once 'db.php';

header('Content-Type: application/json');

if (!empty($_SESSION['user'])) {
    $uid = (int)$_SESSION['user']['id'];
    $db  = getDB();
    
    $stmt = $db->prepare('SELECT nickname, avatar FROM users WHERE id = ?');
    $stmt->bind_param('i', $uid);
    $stmt->execute();
    $res = $stmt->get_result();
    $row = $res->fetch_assoc();
    
    if ($row) {
        $_SESSION['user']['nickname'] = $row['nickname'];
        $_SESSION['user']['avatar']   = $row['avatar'];
    }
    echo json_encode($_SESSION['user']);
} else {
    echo json_encode(null);
}