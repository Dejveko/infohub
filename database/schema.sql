CREATE DATABASE IF NOT EXISTS infohub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE infohub;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email)
);

CREATE TABLE news_sources (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    url VARCHAR(500) NOT NULL,
    rss_url VARCHAR(500) NOT NULL,
    category VARCHAR(50) NOT NULL DEFAULT 'general',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_active (is_active)
);

CREATE TABLE user_preferences (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    source_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (source_id) REFERENCES news_sources(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_source (user_id, source_id)
);

INSERT INTO news_sources (name, url, rss_url, category) VALUES
('BBC News',          'https://www.bbc.com/news',             'http://feeds.bbci.co.uk/news/rss.xml',           'general'),
('Reuters',           'https://www.reuters.com',              'https://feeds.reuters.com/reuters/topNews',       'general'),
('Associated Press',  'https://apnews.com',                   'https://feeds.apnews.com/rss/topnews',           'general'),
('TechCrunch',        'https://techcrunch.com',               'https://techcrunch.com/feed/',                   'technology'),
('The Verge',         'https://www.theverge.com',             'https://www.theverge.com/rss/index.xml',         'technology'),
('Hacker News',       'https://news.ycombinator.com',         'https://hnrss.org/frontpage',                    'technology'),
('NASA News',         'https://www.nasa.gov',                 'https://www.nasa.gov/news-release/feed/',        'science'),
('ESPN',              'https://www.espn.com',                 'https://www.espn.com/espn/rss/news',             'sports');
