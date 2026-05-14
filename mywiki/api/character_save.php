<?php
require_once 'cors.php';
require_once 'db.php';

$user = requireSession();
$body = getBody();
$db = getDB();
$editId = isset($body['id']) ? (int)$body['id'] : null;

if ($editId) {
    $stmt = $db->prepare('SELECT author_id FROM characters WHERE id = ?');
    $stmt->bind_param('i', $editId);
    $stmt->execute();
    if (!$stmt->get_result()->fetch_assoc()) fail('Forbidden', 403);
}

$name = trim($body['name'] ?? '');
$description = trim($body['description'] ?? '');
$quote = trim($body['quote'] ?? '');
$image = $body['image'] ?? '';
$visibility = $body['visibility'] ?? 'public';
$themeMain = $body['theme_main'] ?? '#8b5cf6';
$themeAccent = $body['theme_accent'] ?? '#3b82f6';
$sections = $body['sections'] ?? [];
$tabs = $body['tabs'] ?? [];
$infobox = $body['infobox'] ?? [];
$categories = $body['categories'] ?? [];
$gallery = $body['gallery'] ?? [];

if (!$name) fail('Name required');

$db->begin_transaction();
try {
    if ($editId) {
        $stmt = $db->prepare('UPDATE characters SET name=?, description=?, quote=?, image=?, visibility=?, theme_main=?, theme_accent=? WHERE id=?');
        $stmt->bind_param('sssssssi', $name, $description, $quote, $image, $visibility, $themeMain, $themeAccent, $editId);
        $stmt->execute();
        $charId = $editId;
        foreach (['sections','tabs','infobox_fields','character_categories','gallery'] as $tbl) {
            $db->query("DELETE FROM $tbl WHERE character_id = $charId");
        }
    } else {
        $stmt = $db->prepare('INSERT INTO characters (name, description, quote, image, visibility, theme_main, theme_accent, author_id) VALUES (?,?,?,?,?,?,?,?)');
        $stmt->bind_param('sssssssi', $name, $description, $quote, $image, $visibility, $themeMain, $themeAccent, $user['id']);
        $stmt->execute();
        $charId = $db->insert_id;
    }

    // Sections, Tabs, Infobox, Gallery
    $sStmt = $db->prepare('INSERT INTO sections (character_id, title, content, sort_order) VALUES (?,?,?,?)');
    foreach ($sections as $i => $s) { $sStmt->bind_param('issi', $charId, $s['title'], $s['content'], $i); $sStmt->execute(); }

    $tStmt = $db->prepare('INSERT INTO tabs (character_id, title, content, sort_order) VALUES (?,?,?,?)');
    foreach ($tabs as $i => $t) { $tStmt->bind_param('issi', $charId, $t['title'], $t['content'], $i); $tStmt->execute(); }

    $iStmt = $db->prepare('INSERT INTO infobox_fields (character_id, label, value, sort_order) VALUES (?,?,?,?)');
    foreach ($infobox as $i => $f) { $iStmt->bind_param('issi', $charId, $f['label'], $f['value'], $i); $iStmt->execute(); }

    $gStmt = $db->prepare('INSERT INTO gallery (character_id, image, sort_order) VALUES (?,?,?)');
    foreach ($gallery as $i => $img) { $gStmt->bind_param('isi', $charId, $img, $i); $gStmt->execute(); }

    $db->commit();
    jsonOut(['id' => $charId]);
} catch (Exception $e) { $db->rollback(); fail('Database Error: ' . $e->getMessage()); }