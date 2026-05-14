<?php
require_once 'cors.php';
require_once 'db.php';

$user = requireSession();
$body = getBody();

$bio    = trim($body['bio']    ?? '');
$avatar = $body['avatar'] ?? '';
$nickname = trim($body['nickname'] ?? '');

$db = getDB();

if ($nickname) {
    if (strlen($nickname) < 2 || strlen($nickname) > 30) fail('Nickname must be 2–30 chars');
    if (!preg_match('/^[\w\s\-\.]+$/u', $nickname))       fail('Invalid characters in nickname');
    $chk = $db->prepare('SELECT id FROM users WHERE nickname = ? AND id != ?');
    $chk->execute([$nickname, $user['id']]);
    if ($chk->fetch()) fail('Nickname already taken');
    $db->prepare('UPDATE users SET nickname=?, bio=?, avatar=? WHERE id=?')
       ->execute([$nickname, $bio ?: null, $avatar ?: null, $user['id']]);
    $_SESSION['user']['nickname'] = $nickname;
} else {
    $db->prepare('UPDATE users SET bio=?, avatar=? WHERE id=?')
       ->execute([$bio ?: null, $avatar ?: null, $user['id']]);
}

jsonOut(['ok' => true]);
