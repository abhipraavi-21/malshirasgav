CREATE TABLE IF NOT EXISTS roles (
  id VARCHAR(24) PRIMARY KEY
);
INSERT IGNORE INTO roles (id) VALUES ('administrator'), ('editor'), ('reviewer');
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  role VARCHAR(24) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (role) REFERENCES roles(id)
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash CHAR(64) PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  csrf CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  INDEX (expires_at),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS media (
  id CHAR(36) PRIMARY KEY,
  extension VARCHAR(5) NOT NULL,
  created_by BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS records (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  kind VARCHAR(32) NOT NULL,
  slug VARCHAR(100) NOT NULL,
  category VARCHAR(80) NOT NULL,
  status ENUM('draft','review','approved','published','archived') NOT NULL DEFAULT 'draft',
  verification ENUM('provisional','proposed','verified') NOT NULL DEFAULT 'provisional',
  source VARCHAR(500) NOT NULL,
  reference_year SMALLINT UNSIGNED,
  public_date DATE,
  url VARCHAR(500),
  media_id CHAR(36),
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE (kind,slug),
  INDEX (status,kind,public_date),
  FOREIGN KEY (media_id) REFERENCES media(id)
);
CREATE TABLE IF NOT EXISTS translations (
  record_id BIGINT UNSIGNED NOT NULL,
  locale ENUM('mr','en') NOT NULL,
  title VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  PRIMARY KEY (record_id,locale),
  FOREIGN KEY (record_id) REFERENCES records(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  action VARCHAR(40) NOT NULL,
  target VARCHAR(130) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
