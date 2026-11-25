/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19  Distrib 10.11.14-MariaDB, for debian-linux-gnu (x86_64)
--
-- Host: localhost    Database: supermercado_db
-- ------------------------------------------------------
-- Server version	10.11.14-MariaDB-0ubuntu0.24.04.1

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `categorias`
--

DROP TABLE IF EXISTS `categorias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `categorias` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(80) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categorias_nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categorias`
--

LOCK TABLES `categorias` WRITE;
/*!40000 ALTER TABLE `categorias` DISABLE KEYS */;
INSERT INTO `categorias` VALUES
(9,'Abarrotes y Legumbres'),
(15,'Bebé e Infantil'),
(5,'Bebidas'),
(4,'Carnes y Pescados'),
(8,'Congelados'),
(13,'Conservas y Salsas'),
(10,'Desayuno y Cafetería'),
(16,'Ferretería y Auto'),
(1,'Frutas y Verduras'),
(3,'Lácteos y Huevos'),
(7,'Limpieza'),
(11,'Limpieza y Hogar'),
(14,'Mascotas'),
(2,'Panadería y Pastelería'),
(12,'Perfumería y Cuidado Personal'),
(6,'Snacks y Dulces');
/*!40000 ALTER TABLE `categorias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `metros_tramos`
--

DROP TABLE IF EXISTS `metros_tramos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `metros_tramos` (
  `tramo_id` int(10) unsigned NOT NULL,
  `metros` decimal(3,1) NOT NULL,
  PRIMARY KEY (`tramo_id`),
  CONSTRAINT `fk_metros_tramos_tramo` FOREIGN KEY (`tramo_id`) REFERENCES `tramos_metro` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_metros_tramos_metros` CHECK (`metros` between 0.1 and 5.0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `metros_tramos`
--

LOCK TABLES `metros_tramos` WRITE;
/*!40000 ALTER TABLE `metros_tramos` DISABLE KEYS */;
INSERT INTO `metros_tramos` VALUES
(7,2.4),
(67,1.5),
(76,1.5);
/*!40000 ALTER TABLE `metros_tramos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `modulos_gondola`
--

DROP TABLE IF EXISTS `modulos_gondola`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `modulos_gondola` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `tramo_id` int(10) unsigned NOT NULL,
  `nivel_altura` tinyint(3) unsigned NOT NULL,
  `capacidad_max` smallint(5) unsigned NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_modulos_tramo_nivel` (`tramo_id`,`nivel_altura`),
  CONSTRAINT `fk_modulos_tramo` FOREIGN KEY (`tramo_id`) REFERENCES `tramos_metro` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_modulos_nivel_altura` CHECK (`nivel_altura` > 0),
  CONSTRAINT `chk_modulos_capacidad_max` CHECK (`capacidad_max` > 0)
) ENGINE=InnoDB AUTO_INCREMENT=486 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `modulos_gondola`
--

LOCK TABLES `modulos_gondola` WRITE;
/*!40000 ALTER TABLE `modulos_gondola` DISABLE KEYS */;
INSERT INTO `modulos_gondola` VALUES
(1,1,1,80),
(2,1,2,60),
(3,1,3,40),
(4,2,1,80),
(5,2,2,60),
(6,2,3,40),
(7,3,1,80),
(8,3,2,60),
(9,3,3,40),
(10,4,1,80),
(11,4,2,60),
(12,4,3,40),
(13,5,1,80),
(14,5,2,60),
(15,5,3,40),
(16,6,1,80),
(17,6,2,60),
(18,6,3,40),
(19,7,1,80),
(20,7,2,60),
(21,7,3,40),
(22,8,1,80),
(23,8,2,60),
(24,8,3,40),
(25,9,1,80),
(26,9,2,60),
(27,9,3,40),
(28,10,1,80),
(29,10,2,60),
(30,10,3,40),
(31,11,1,80),
(32,11,2,60),
(33,11,3,40),
(34,12,1,80),
(35,12,2,60),
(36,12,3,40),
(37,13,1,80),
(38,13,2,60),
(39,13,3,40),
(40,14,1,80),
(41,14,2,60),
(42,14,3,40),
(43,15,1,80),
(44,15,2,60),
(45,15,3,40),
(46,16,1,80),
(47,16,2,60),
(48,16,3,40),
(49,17,1,80),
(50,17,2,60),
(51,17,3,40),
(52,18,1,80),
(53,18,2,60),
(54,18,3,40),
(55,19,1,80),
(56,19,2,60),
(57,19,3,40),
(58,20,1,80),
(59,20,2,60),
(60,20,3,40),
(61,21,1,80),
(62,21,2,60),
(63,21,3,40),
(64,22,1,80),
(65,22,2,60),
(66,22,3,40),
(67,23,1,80),
(68,23,2,60),
(69,23,3,40),
(70,24,1,80),
(71,24,2,60),
(72,24,3,40),
(73,25,1,30),
(74,29,1,30),
(75,33,1,30),
(76,37,1,30),
(77,41,1,30),
(78,45,1,30),
(79,26,1,30),
(80,30,1,30),
(81,34,1,30),
(82,38,1,30),
(83,42,1,30),
(84,46,1,30),
(85,27,1,30),
(86,31,1,30),
(87,35,1,30),
(88,39,1,30),
(89,43,1,30),
(90,47,1,30),
(91,28,1,30),
(92,32,1,30),
(93,36,1,30),
(94,40,1,30),
(95,44,1,30),
(96,48,1,30),
(97,25,2,30),
(98,29,2,30),
(99,33,2,30),
(100,37,2,30),
(101,41,2,30),
(102,45,2,30),
(103,26,2,30),
(104,30,2,30),
(105,34,2,30),
(106,38,2,30),
(107,42,2,30),
(108,46,2,30),
(109,27,2,30),
(110,31,2,30),
(111,35,2,30),
(112,39,2,30),
(113,43,2,30),
(114,47,2,30),
(115,28,2,30),
(116,32,2,30),
(117,36,2,30),
(118,40,2,30),
(119,44,2,30),
(120,48,2,30),
(121,25,3,30),
(122,29,3,30),
(123,33,3,30),
(124,37,3,30),
(125,41,3,30),
(126,45,3,30),
(127,26,3,30),
(128,30,3,30),
(129,34,3,30),
(130,38,3,30),
(131,42,3,30),
(132,46,3,30),
(133,27,3,30),
(134,31,3,30),
(135,35,3,30),
(136,39,3,30),
(137,43,3,30),
(138,47,3,30),
(139,28,3,30),
(140,32,3,30),
(141,36,3,30),
(142,40,3,30),
(143,44,3,30),
(144,48,3,30),
(200,56,1,30),
(201,57,1,30),
(202,58,1,30),
(203,59,1,30),
(204,60,1,30),
(205,61,1,30),
(206,62,1,30),
(207,63,1,30),
(208,64,1,30),
(209,65,1,30),
(210,66,1,30),
(211,67,1,30),
(212,68,1,30),
(213,69,1,30),
(214,70,1,30),
(215,71,1,30),
(216,72,1,30),
(217,73,1,30),
(218,74,1,30),
(219,75,1,30),
(220,76,1,30),
(221,77,1,30),
(222,78,1,30),
(223,79,1,30),
(224,80,1,30),
(225,81,1,30),
(226,82,1,30),
(227,83,1,30),
(228,84,1,30),
(229,85,1,30),
(230,86,1,30),
(231,87,1,30),
(232,88,1,30),
(233,89,1,30),
(234,90,1,30),
(235,91,1,30),
(236,92,1,30),
(237,93,1,30),
(238,94,1,30),
(239,95,1,30),
(242,98,1,30),
(243,99,1,30),
(244,100,1,30),
(245,101,1,30),
(248,56,2,30),
(249,57,2,30),
(250,58,2,30),
(251,59,2,30),
(252,60,2,30),
(253,61,2,30),
(254,62,2,30),
(255,63,2,30),
(256,64,2,30),
(257,65,2,30),
(258,66,2,30),
(259,67,2,30),
(260,68,2,30),
(261,69,2,30),
(262,70,2,30),
(263,71,2,30),
(264,72,2,30),
(265,73,2,30),
(266,74,2,30),
(267,75,2,30),
(268,76,2,30),
(269,77,2,30),
(270,78,2,30),
(271,79,2,30),
(272,80,2,30),
(273,81,2,30),
(274,82,2,30),
(275,83,2,30),
(276,84,2,30),
(277,85,2,30),
(278,86,2,30),
(279,87,2,30),
(280,88,2,30),
(281,89,2,30),
(282,90,2,30),
(283,91,2,30),
(284,92,2,30),
(285,93,2,30),
(286,94,2,30),
(287,95,2,30),
(290,98,2,30),
(291,99,2,30),
(292,100,2,30),
(293,101,2,30),
(296,56,3,30),
(297,57,3,30),
(298,58,3,30),
(299,59,3,30),
(300,60,3,30),
(301,61,3,30),
(302,62,3,30),
(303,63,3,30),
(304,64,3,30),
(305,65,3,30),
(306,66,3,30),
(307,67,3,30),
(308,68,3,30),
(309,69,3,30),
(310,70,3,30),
(311,71,3,30),
(312,72,3,30),
(313,73,3,30),
(314,74,3,30),
(315,75,3,30),
(316,76,3,30),
(317,77,3,30),
(318,78,3,30),
(319,79,3,30),
(320,80,3,30),
(321,81,3,30),
(322,82,3,30),
(323,83,3,30),
(324,84,3,30),
(325,85,3,30),
(326,86,3,30),
(327,87,3,30),
(328,88,3,30),
(329,89,3,30),
(330,90,3,30),
(331,91,3,30),
(332,92,3,30),
(333,93,3,30),
(334,94,3,30),
(335,95,3,30),
(338,98,3,30),
(339,99,3,30),
(340,100,3,30),
(341,101,3,30),
(455,119,1,30),
(456,119,2,30),
(457,119,3,30),
(458,120,1,30),
(459,120,2,30),
(460,120,3,30),
(461,121,1,30),
(462,121,2,30),
(463,121,3,30),
(464,122,1,30),
(465,122,2,30),
(466,122,3,30),
(467,123,1,30),
(468,123,2,30),
(469,123,3,30),
(470,124,1,30),
(471,124,2,30),
(472,124,3,30),
(473,125,1,30),
(474,125,2,30),
(475,125,3,30),
(476,126,1,30),
(477,126,2,30),
(478,126,3,30);
/*!40000 ALTER TABLE `modulos_gondola` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `monopallets_pasillo`
--

DROP TABLE IF EXISTS `monopallets_pasillo`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `monopallets_pasillo` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `bloque` tinyint(3) unsigned NOT NULL,
  `producto_id` int(10) unsigned NOT NULL,
  `motivo` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_monopallets_bloque` (`bloque`),
  KEY `fk_monopallets_producto` (`producto_id`),
  CONSTRAINT `fk_monopallets_producto` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_monopallets_bloque` CHECK (`bloque` between 1 and 4),
  CONSTRAINT `chk_monopallets_motivo` CHECK (char_length(trim(`motivo`)) > 0)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `monopallets_pasillo`
--

LOCK TABLES `monopallets_pasillo` WRITE;
/*!40000 ALTER TABLE `monopallets_pasillo` DISABLE KEYS */;
INSERT INTO `monopallets_pasillo` VALUES
(1,2,18,'Promoción'),
(2,1,38,'Promoción');
/*!40000 ALTER TABLE `monopallets_pasillo` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pasillos`
--

DROP TABLE IF EXISTS `pasillos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `pasillos` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `numero_pasillo` tinyint(3) unsigned NOT NULL,
  `nombre_seccion` varchar(100) NOT NULL,
  `fila_grid` tinyint(3) unsigned NOT NULL,
  `col_grid` tinyint(3) unsigned NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_pasillos_numero` (`numero_pasillo`),
  UNIQUE KEY `uq_pasillos_grid` (`fila_grid`,`col_grid`),
  CONSTRAINT `chk_pasillos_fila_grid` CHECK (`fila_grid` > 0),
  CONSTRAINT `chk_pasillos_col_grid` CHECK (`col_grid` > 0)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pasillos`
--

LOCK TABLES `pasillos` WRITE;
/*!40000 ALTER TABLE `pasillos` DISABLE KEYS */;
INSERT INTO `pasillos` VALUES
(1,1,'Frutas y Verduras',2,2),
(2,2,'Panadería y Pastelería',3,2),
(3,3,'Lácteos y Huevos',4,2),
(4,4,'Bebidas y Snacks',5,2),
(5,5,'Abarrotes y Legumbres',6,2),
(6,6,'Desayuno y Cafetería',7,2),
(7,7,'Limpieza y Hogar',8,2),
(8,8,'Perfumería y Cuidado Personal',9,2),
(9,9,'Conservas y Salsas',2,1),
(10,10,'Aceites y Condimentos',3,1),
(11,11,'Pastas y Arroces',4,1),
(12,12,'Limpieza Pesada',5,1),
(13,13,'Papelería y Hogar',6,1),
(14,14,'Cuidado Capilar',7,1),
(15,15,'Bebé e Infantil',8,1),
(16,16,'Mascotas',9,1);
/*!40000 ALTER TABLE `pasillos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `productos`
--

DROP TABLE IF EXISTS `productos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `productos` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `sku` varchar(40) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `precio` decimal(10,2) NOT NULL,
  `categoria_id` int(10) unsigned NOT NULL,
  `metros_asignados` decimal(3,1) NOT NULL DEFAULT 1.0 CHECK (`metros_asignados` in (0.5,1.0,1.5,2.0)),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_productos_sku` (`sku`),
  KEY `idx_productos_nombre` (`nombre`),
  KEY `idx_productos_categoria` (`categoria_id`),
  CONSTRAINT `fk_productos_categoria` FOREIGN KEY (`categoria_id`) REFERENCES `categorias` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `chk_productos_precio` CHECK (`precio` >= 0)
) ENGINE=InnoDB AUTO_INCREMENT=40 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `productos`
--

LOCK TABLES `productos` WRITE;
/*!40000 ALTER TABLE `productos` DISABLE KEYS */;
INSERT INTO `productos` VALUES
(1,'FRV-001','Banana Cavendish (kg)',1490.00,1,1.0),
(2,'FRV-002','Tomate cherry (kg)',2990.00,1,1.0),
(3,'FRV-003','Manzana roja (kg)',1890.00,1,1.0),
(4,'FRV-004','Lechuga  (unidad)',1190.00,1,1.0),
(5,'PAN-001','Pan de molde integral 500 g',2490.00,2,1.0),
(6,'PAN-002','Croissant de mantequilla (unidad)',990.00,2,1.0),
(7,'PAN-003','Baguette francés 250 g',1490.00,2,1.0),
(8,'LAC-001','Leche entera 1 L',1190.00,3,1.5),
(9,'LAC-002','Huevos camperos (docena)',3490.00,3,1.0),
(10,'LAC-003','Yogur natural 4 x 125 g',1790.00,3,1.0),
(11,'LAC-004','Queso semicurado 250 g',3990.00,3,1.0),
(12,'BEB-001','Agua mineral 1,5 L',990.00,5,1.0),
(13,'BEB-002','Refresco cola 2 L',2190.00,5,1.0),
(14,'SNA-001','Patatas fritas 150 g',1990.00,6,1.0),
(15,'LIM-001','Detergente líquido 2 L',5990.00,7,1.0),
(16,'ABA-001','Arroz Tucapel Grado 1 1kg',1490.00,9,1.0),
(17,'ABA-002','Tallarines Carozzi N° 5 400g',1090.00,9,1.0),
(18,'ABA-003','Aceite Vegetal Miraflores 1L',2390.00,9,1.0),
(19,'ABA-004','Lentejas 6mm Banquete 1kg',2690.00,9,1.0),
(20,'ABA-005','Salsa de Tomate Pomarola 200g',690.00,9,1.0),
(21,'ABA-006','Atún Lomitos en Agua San José 170g',1590.00,9,1.0),
(22,'DES-001','Café Nescafé Tradición Tarro 170g',5490.00,10,1.0),
(23,'DES-002','Té Supremo Ceylon 100 bolsas',3290.00,10,1.0),
(24,'DES-003','Cereal Chocapic Nestlé 500g',3790.00,10,1.0),
(25,'DES-004','Mermelada Frutilla Watts 250g',1390.00,10,1.0),
(26,'DES-005','Galletas Tritón Chocolate 126g',890.00,10,1.0),
(27,'DES-006','Azúcar Blanca Iansa 1kg',1290.00,10,1.0),
(28,'LIM-002','Cloro Tradicional Clorinda 1L',1190.00,11,1.0),
(29,'LIM-003','Papel Higiénico Elite Doble Hoja 8un',4490.00,11,1.0),
(30,'LIM-004','Lavaloza Quix Limón 750ml',1890.00,11,1.0),
(31,'LIM-005','Limpiapisos Poet Lavanda 1.8L',2490.00,11,1.0),
(32,'LIM-006','Toalla de Papel Nova Clásica 3un',2790.00,11,1.0),
(33,'PER-001','Shampoo Pantene Restauración 400ml',4290.00,12,1.0),
(34,'PER-002','Pasta Dental Colgate Total 12 90g',2190.00,12,1.0),
(35,'PER-003','Jabón Líquido Dove Original 250ml',2590.00,12,1.0),
(36,'PER-004','Desodorante Rexona Men Aerosol 150ml',3190.00,12,1.0),
(37,'PER-005','Crema Corporal Nivea Soft 200ml',3890.00,12,1.0),
(38,'PER-006','Cepillo Dental Oral-B Pro Salud 2un',2990.00,12,1.0);
/*!40000 ALTER TABLE `productos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tramos_metro`
--

DROP TABLE IF EXISTS `tramos_metro`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `tramos_metro` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `pasillo_id` int(10) unsigned NOT NULL,
  `numero_metro` tinyint(3) unsigned NOT NULL,
  `lado` enum('izquierda','derecha') NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_tramos_pasillo_metro_lado` (`pasillo_id`,`numero_metro`,`lado`),
  CONSTRAINT `fk_tramos_pasillo` FOREIGN KEY (`pasillo_id`) REFERENCES `pasillos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_tramos_numero_metro` CHECK (`numero_metro` > 0)
) ENGINE=InnoDB AUTO_INCREMENT=134 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tramos_metro`
--

LOCK TABLES `tramos_metro` WRITE;
/*!40000 ALTER TABLE `tramos_metro` DISABLE KEYS */;
INSERT INTO `tramos_metro` VALUES
(1,1,1,'izquierda'),
(4,1,1,'derecha'),
(2,1,2,'izquierda'),
(5,1,2,'derecha'),
(3,1,3,'izquierda'),
(6,1,3,'derecha'),
(7,2,1,'izquierda'),
(10,2,1,'derecha'),
(8,2,2,'izquierda'),
(11,2,2,'derecha'),
(9,2,3,'izquierda'),
(12,2,3,'derecha'),
(13,3,1,'izquierda'),
(16,3,1,'derecha'),
(14,3,2,'izquierda'),
(17,3,2,'derecha'),
(15,3,3,'izquierda'),
(18,3,3,'derecha'),
(19,4,1,'izquierda'),
(22,4,1,'derecha'),
(20,4,2,'izquierda'),
(23,4,2,'derecha'),
(21,4,3,'izquierda'),
(24,4,3,'derecha'),
(119,4,4,'izquierda'),
(120,4,4,'derecha'),
(25,5,1,'izquierda'),
(29,5,1,'derecha'),
(33,5,2,'izquierda'),
(37,5,2,'derecha'),
(41,5,3,'izquierda'),
(45,5,3,'derecha'),
(121,5,4,'izquierda'),
(122,5,4,'derecha'),
(26,6,1,'izquierda'),
(30,6,1,'derecha'),
(34,6,2,'izquierda'),
(38,6,2,'derecha'),
(42,6,3,'izquierda'),
(46,6,3,'derecha'),
(27,7,1,'izquierda'),
(31,7,1,'derecha'),
(35,7,2,'izquierda'),
(39,7,2,'derecha'),
(43,7,3,'izquierda'),
(47,7,3,'derecha'),
(28,8,1,'izquierda'),
(32,8,1,'derecha'),
(36,8,2,'izquierda'),
(40,8,2,'derecha'),
(44,8,3,'izquierda'),
(48,8,3,'derecha'),
(56,9,1,'izquierda'),
(57,9,1,'derecha'),
(58,9,2,'izquierda'),
(59,9,2,'derecha'),
(60,9,3,'izquierda'),
(61,9,3,'derecha'),
(62,10,1,'izquierda'),
(63,10,1,'derecha'),
(64,10,2,'izquierda'),
(65,10,2,'derecha'),
(66,10,3,'izquierda'),
(67,10,3,'derecha'),
(68,11,1,'izquierda'),
(69,11,1,'derecha'),
(70,11,2,'izquierda'),
(71,11,2,'derecha'),
(72,11,3,'izquierda'),
(73,11,3,'derecha'),
(123,11,4,'izquierda'),
(124,11,4,'derecha'),
(74,12,1,'izquierda'),
(75,12,1,'derecha'),
(76,12,2,'izquierda'),
(77,12,2,'derecha'),
(78,12,3,'izquierda'),
(79,12,3,'derecha'),
(125,12,4,'izquierda'),
(126,12,4,'derecha'),
(80,13,1,'izquierda'),
(81,13,1,'derecha'),
(82,13,2,'izquierda'),
(83,13,2,'derecha'),
(84,13,3,'izquierda'),
(85,13,3,'derecha'),
(86,14,1,'izquierda'),
(87,14,1,'derecha'),
(88,14,2,'izquierda'),
(89,14,2,'derecha'),
(90,14,3,'izquierda'),
(91,14,3,'derecha'),
(92,15,1,'izquierda'),
(93,15,1,'derecha'),
(94,15,2,'izquierda'),
(95,15,2,'derecha'),
(98,16,1,'izquierda'),
(99,16,1,'derecha'),
(100,16,2,'izquierda'),
(101,16,2,'derecha');
/*!40000 ALTER TABLE `tramos_metro` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ubicacion_stock_sala`
--

DROP TABLE IF EXISTS `ubicacion_stock_sala`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ubicacion_stock_sala` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `producto_id` int(10) unsigned NOT NULL,
  `modulo_id` int(10) unsigned NOT NULL,
  `cantidad_actual` int(10) unsigned NOT NULL DEFAULT 0,
  `stock_minimo` int(10) unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_stock_producto_modulo` (`producto_id`,`modulo_id`),
  KEY `idx_stock_modulo` (`modulo_id`),
  KEY `idx_stock_alertas` (`cantidad_actual`,`stock_minimo`),
  CONSTRAINT `fk_stock_modulo` FOREIGN KEY (`modulo_id`) REFERENCES `modulos_gondola` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_stock_producto` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_stock_cantidad_actual` CHECK (`cantidad_actual` >= 0),
  CONSTRAINT `chk_stock_minimo` CHECK (`stock_minimo` >= 0)
) ENGINE=InnoDB AUTO_INCREMENT=50 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ubicacion_stock_sala`
--

LOCK TABLES `ubicacion_stock_sala` WRITE;
/*!40000 ALTER TABLE `ubicacion_stock_sala` DISABLE KEYS */;
INSERT INTO `ubicacion_stock_sala` VALUES
(1,1,2,13,12),
(2,1,11,17,8),
(3,2,3,37,10),
(4,3,1,11,10),
(5,4,11,6,8),
(6,5,20,0,8),
(7,6,21,6,6),
(8,7,19,18,6),
(9,8,38,45,15),
(10,8,47,35,10),
(11,9,39,19,10),
(12,10,37,30,12),
(13,11,47,9,8),
(14,12,56,60,20),
(15,12,65,25,15),
(16,13,57,18,12),
(17,14,65,16,10),
(18,15,66,7,6),
(19,16,97,22,5),
(20,17,99,22,5),
(21,18,101,22,5),
(22,19,98,22,5),
(23,20,100,22,5),
(24,21,102,22,5),
(25,22,103,22,5),
(26,23,105,22,5),
(27,24,107,22,5),
(28,25,104,22,5),
(29,26,106,22,5),
(30,27,108,22,5),
(31,28,111,22,5),
(32,29,113,22,5),
(33,30,110,22,5),
(34,31,112,22,5),
(35,32,114,22,5),
(36,33,115,22,5),
(37,34,117,22,5),
(38,35,119,22,5),
(39,36,116,22,5),
(40,37,118,0,5),
(41,38,120,22,5);
/*!40000 ALTER TABLE `ubicacion_stock_sala` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `rol` enum('admin','reponedor','cliente') NOT NULL DEFAULT 'cliente',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_usuarios_email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES
(1,'Ana García','admin@supermercado.local','$2b$10$1b5jQP1LZvHgcYQ1AsABLOfpjyk3WyQed3ALz/t4NoSOSdFygrLum','admin'),
(2,'Carlos Ruiz','reponedor@supermercado.local','$2b$10$GP0hClb9Lm20X1dn57igHOj.r2hpL.qYE9DxoeceyLy8MPHuTI326','reponedor'),
(3,'Lucía Martínez','cliente@supermercado.local','$2b$10$zqy4P2bOIFmk8tx5Py0okOzXXmabo0r.hLx1po0GE0KMTj.AzDQJK','cliente');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-23  8:57:21
