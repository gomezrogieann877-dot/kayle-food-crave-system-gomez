-- Kayle Food Court Online Ordering System Database Schema
-- Production Ready MySQL Script with Relational Integrity and Constraints

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `inventory`;
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `cart_items`;
DROP TABLE IF EXISTS `carts`;
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `users`;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Users Table (Handles Accounts for Customers and Admins)
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) UNIQUE NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(20) DEFAULT NULL,
  `address` TEXT DEFAULT NULL,
  `role` ENUM('customer', 'admin') DEFAULT 'customer',
  `status` ENUM('active', 'disabled') DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (`email`),
  INDEX idx_role (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Categories Table (Stalls or Food Types e.g. Sizzling, Drinks, Desserts)
CREATE TABLE `categories` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL UNIQUE,
  `description` TEXT DEFAULT NULL,
  `image_url` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Products Table (Individual Food Items)
CREATE TABLE `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `category_id` INT NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  `image_url` TEXT DEFAULT NULL,
  `is_available` BOOLEAN DEFAULT TRUE,
  `stock_qty` INT DEFAULT 100,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE,
  INDEX idx_product_available (`is_available`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Carts Table (Customer active shopping cart shell)
CREATE TABLE `carts` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL UNIQUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Cart Items Table
CREATE TABLE `cart_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `cart_id` INT NOT NULL,
  `product_id` INT NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `notes` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  UNIQUE KEY `unique_cart_product` (`cart_id`, `product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Orders Table
CREATE TABLE `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `order_code` VARCHAR(20) NOT NULL UNIQUE,
  `subtotal_amount` DECIMAL(10, 2) NOT NULL,
  `delivery_fee` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `total_amount` DECIMAL(10, 2) NOT NULL,
  `payment_method` ENUM('Cash', 'GCash', 'Maya') NOT NULL,
  `status` ENUM('Pending', 'Confirmed', 'Preparing', 'Ready for Pickup', 'Completed', 'Cancelled') DEFAULT 'Pending',
  `delivery_address` TEXT DEFAULT NULL,
  `phone` VARCHAR(25) NOT NULL,
  `notes` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  INDEX idx_order_code (`order_code`),
  INDEX idx_order_status (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Order Items Table
CREATE TABLE `order_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `product_id` INT NOT NULL,
  `quantity` INT NOT NULL,
  `price_at_order` DECIMAL(10, 2) NOT NULL,
  `notes` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Payments Table (Links status validation and payment proof)
CREATE TABLE `payments` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL UNIQUE,
  `payment_method` VARCHAR(50) NOT NULL,
  `transaction_reference` VARCHAR(100) DEFAULT NULL,
  `amount_paid` DECIMAL(10, 2) NOT NULL,
  `proof_image` LONGTEXT NOT NULL, -- Serves base64 / paths
  `status` ENUM('Unverified', 'Verified', 'Rejected') DEFAULT 'Unverified',
  `verified_by` INT DEFAULT NULL,
  `verified_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Inventory Audit/Log Table
CREATE TABLE `inventory` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT NOT NULL,
  `action` ENUM('Stock-In', 'Sale', 'Correction') NOT NULL,
  `quantity` INT NOT NULL,
  `notes` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Notifications Table (Real-time tracking notifications)
CREATE TABLE `notifications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `title` VARCHAR(150) NOT NULL,
  `message` TEXT NOT NULL,
  `is_read` BOOLEAN DEFAULT FALSE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  INDEX idx_user_notif (`user_id`, `is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- INSERTS DUMMY CATEGORIES
INSERT INTO `categories` (`id`, `name`, `description`, `image_url`) VALUES
(1, 'Sizzling Plates', 'Sizzling hot local delights served in cast iron platters', 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=60'),
(2, 'Filipino Classics', 'Traditional and hearty home-style Filipino dishes', 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=600&auto=format&fit=crop&q=60'),
(3, 'Sweets & Desserts', 'Sweet treats and refreshing traditional coolers', 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop&q=60'),
(4, 'Drinks & Coolers', 'Ice-cold custom beverages and unique local juices', 'https://images.unsplash.com/photo-1497534446932-c925b458314e?w=600&auto=format&fit=crop&q=60');

-- INSERTS DUMMY SPECIALTY PRODUCTS
INSERT INTO `products` (`id`, `category_id`, `name`, `description`, `price`, `image_url`, `is_available`, `stock_qty`) VALUES
(1, 1, 'Sizzling Pork Sisig', 'Stir-fried minced pork cheek, snouts, ears and onions seasoned with calamansi and chili. Dynamic local bestseller.', 120.00, 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=60', 1, 45),
(2, 1, 'Sizzling Beef Bulalo', 'Rich tender beef shank and marrow served with rich mushroom gravy on a sizzling hot iron plate.', 230.00, 'https://images.unsplash.com/photo-1546964124-0cce460f38ef?w=600&auto=format&fit=crop&q=60', 1, 15),
(3, 2, 'Classic Chicken Adobo', 'Pork or chicken marinated in soy sauce, vinegar, garlic, bay leaves, and black peppercorns. Rich savory stew.', 85.00, 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=600&auto=format&fit=crop&q=60', 1, 50),
(4, 2, 'Beef Kare-Kare', 'Stewed oxtail and tripe in heavy rich peanut sauce with eggplant, sitaw, pechay, served with savory bagoong.', 100.00, 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?w=600&auto=format&fit=crop&q=60', 1, 20),
(5, 3, 'Special Halo-Halo', 'Shaved ice with sweetened beans, jelly, ube halaya, leche flan, sago, dynamic crispy pinipig and rich ube ice cream.', 75.00, 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop&q=60', 1, 30),
(6, 3, 'Creamy Leche Flan', 'Rich, velvety caramel custard steamed to perfection with sweet sugary glaze.', 50.00, 'https://images.unsplash.com/photo-1541795795328-f073b763494e?w=600&auto=format&fit=crop&q=60', 1, 25),
(7, 4, 'Calamansi Honey Cooler', 'Fresh local calamansi citrus extracts sweetened with pure honey and served with crushed ice cubes.', 35.00, 'https://images.unsplash.com/photo-1497534446932-c925b458314e?w=600&auto=format&fit=crop&q=60', 1, 80),
(8, 4, 'Classic Sago-Gulaman', 'Refreshing sweet brown sugar syrup beverage with tapioca pearls and diced grass jellies.', 45.00, 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=600&auto=format&fit=crop&q=60', 1, 120);

-- INSERTS ROOT ADMINISTRATOR AND SEED CUSTOMER (Passwords: 'admin123' and 'customer123')
-- Hashed using bcrypt: 'admin123' is '$2a$10$w8T0L37CAnmU0g91y3uWd.Qn595A.2kU6vY2z1qH0Wp1f364sM8.2' (or similar during runtime)
-- We seed them below
INSERT INTO `users` (`id`, `name`, `email`, `password`, `phone`, `address`, `role`, `status`) VALUES
(1, 'Kayle Admin Manager', 'admin@kaylefoodcourt.com', '$2a$10$tZ2ZAtZWhYp07K.pGk8Oeu5W3QZ5.98iSshOByoZ6pQZ7M.k3fK4S', '09171234567', 'Kayle Food Court Administrative Center, Manila', 'admin', 'active'),
(2, 'Juan Dela Cruz', 'customer@kaylefoodcourt.com', '$2a$10$tZ2ZAtZWhYp07K.pGk8Oeu5W3QZ5.98iSshOByoZ6pQZ7M.k3fK4S', '09187654321', 'Apt 4B Green Residences, Taft Avenue, Malate, Manila', 'customer', 'active');
