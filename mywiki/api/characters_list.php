<?php
require_once 'cors.php';
require_once 'db.php';

$db         = getDB();
$userId     = $_SESSION['user']['id'] ?? null;
$category   = $_GET['category'] ?? null;
$search     = $_GET['search']   ?? null;

$sql = 'SELECT c.id, c.name, c.description, c.image, c.visibility, u.username AS author 
        FROM characters c JOIN users u ON u.id = c.author_id';

$where = [];
$types = "";
$params = [];

if ($userId) {
    $where[] = '(c.visibility = "public" OR c.author_id = ?)';
    $params[] = $userId;
    $types .= "i";
} else {
    $where[] = 'c.visibility = "public"';
}

if ($category) {
    $sql .= ' JOIN character_categories cc ON cc.character_id = c.id JOIN categories cat ON cat.id = cc.category_id ';
    $where[] = 'cat.name = ?';
    $params[] = $category;
    $types .= "s";
}

if ($search) {
    $where[] = '(c.name LIKE ? OR c.description LIKE ?)';
    $searchTerm = "%$search%";
    $params[] = $searchTerm;
    $params[] = $searchTerm;
    $types .= "ss";
}

if ($where) $sql .= ' WHERE ' . implode(' AND ', $where);
$sql .= ' ORDER BY c.created_at DESC';

$stmt = $db->prepare($sql);
if ($params) $stmt->bind_param($types, ...$params);
$stmt->execute();
$characters = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

// Get categories for sidebar
$allCatsRes = $db->query('SELECT name FROM categories ORDER BY name');
$allCats = [];
while($row = $allCatsRes->fetch_assoc()) $allCats[] = $row['name'];

jsonOut([
    'characters'     => $characters,
    'allCategories'  => $allCats,
]);