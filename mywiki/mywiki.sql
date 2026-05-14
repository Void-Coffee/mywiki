CREATE DATABASE mywiki CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mywiki;

CREATE TABLE users (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    username   VARCHAR(50)  NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    nickname   VARCHAR(30)  DEFAULT NULL UNIQUE,
    created_at DATETIME     DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE characters (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    name         VARCHAR(150) NOT NULL,
    description  TEXT,
    quote        VARCHAR(500),
    image        MEDIUMTEXT,
    visibility   ENUM('public','private') DEFAULT 'public',
    theme_main   VARCHAR(20)  DEFAULT '#8b5cf6',
    theme_accent VARCHAR(20)  DEFAULT '#3b82f6',
    author_id    INT NOT NULL,
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE sections (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    character_id INT NOT NULL,
    title        VARCHAR(200),
    content      TEXT,
    sort_order   INT DEFAULT 0,
    FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE
);

CREATE TABLE tabs (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    character_id INT NOT NULL,
    title        VARCHAR(200),
    content      TEXT,
    sort_order   INT DEFAULT 0,
    FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE
);

CREATE TABLE infobox_fields (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    character_id INT NOT NULL,
    label        VARCHAR(200),
    value        TEXT,
    sort_order   INT DEFAULT 0,
    FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE
);

CREATE TABLE categories (
    id   INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE character_categories (
    character_id INT NOT NULL,
    category_id  INT NOT NULL,
    PRIMARY KEY (character_id, category_id),
    FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id)  REFERENCES categories(id) ON DELETE CASCADE
);

CREATE TABLE gallery (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    character_id INT NOT NULL,
    image        MEDIUMTEXT NOT NULL,
    sort_order   INT DEFAULT 0,
    FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE
);

CREATE TABLE comments (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    character_id INT NOT NULL,
    user_id      INT NOT NULL,
    body         TEXT NOT NULL,
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)      REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE likes (
    character_id INT NOT NULL,
    user_id      INT NOT NULL,
    PRIMARY KEY (character_id, user_id),
    FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)      REFERENCES users(id) ON DELETE CASCADE
);

-- User profile additions
ALTER TABLE users ADD COLUMN IF NOT EXISTS bio TEXT DEFAULT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar MEDIUMTEXT DEFAULT NULL;

-- Comment likes/dislikes
CREATE TABLE IF NOT EXISTS comment_votes (
    comment_id INT NOT NULL,
    user_id    INT NOT NULL,
    vote       TINYINT NOT NULL, -- 1 = like, -1 = dislike
    PRIMARY KEY (comment_id, user_id),
    FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE
);

-- Comment replies (self-referencing)
ALTER TABLE comments ADD COLUMN IF NOT EXISTS parent_id INT DEFAULT NULL;
ALTER TABLE comments ADD FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE;
