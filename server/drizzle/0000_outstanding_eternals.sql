CREATE TABLE `achievements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`sectionId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`field` varchar(255),
	`objective` text,
	`challenge` text,
	`executionPlan` text,
	`principalRole` text,
	`team` text,
	`results` text,
	`impact` text,
	`kpi` text,
	`improvementOpportunities` text,
	`status` enum('draft','active','archived') DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `achievements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cards` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`sectionId` int NOT NULL,
	`cardType` varchar(100) NOT NULL,
	`title` varchar(255) NOT NULL,
	`data` longtext NOT NULL,
	`status` enum('draft','active','archived') DEFAULT 'active',
	`completionPercentage` decimal(5,2) DEFAULT '0',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cards_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `criteria` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`category` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `criteria_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `evidence` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`achievementId` int,
	`criteriaId` int,
	`title` varchar(255) NOT NULL,
	`description` text,
	`evidenceType` enum('file','link','text') NOT NULL,
	`fileUrl` varchar(512),
	`externalLink` varchar(512),
	`category` varchar(255),
	`uploadedBy` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `evidence_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `file_status` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`totalSections` int DEFAULT 22,
	`completedSections` int DEFAULT 0,
	`totalAchievements` int DEFAULT 0,
	`totalEvidence` int DEFAULT 0,
	`totalInitiatives` int DEFAULT 0,
	`excellenceReadiness` decimal(5,2) DEFAULT '0',
	`lastUpdated` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `file_status_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `kpis` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`sectionId` int,
	`name` varchar(255) NOT NULL,
	`description` text,
	`targetValue` decimal(10,2),
	`currentValue` decimal(10,2),
	`unit` varchar(100),
	`status` enum('on_track','at_risk','off_track') DEFAULT 'on_track',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `kpis_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `partnerships` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`sectionId` int NOT NULL,
	`partnerName` varchar(255) NOT NULL,
	`partnershipType` varchar(255),
	`objective` text,
	`executionPlan` text,
	`schoolRole` text,
	`principalRole` text,
	`results` text,
	`impact` text,
	`successIndicators` text,
	`status` enum('draft','active','archived') DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `partnerships_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `principal_data` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`fullName` varchar(255) NOT NULL,
	`qualification` varchar(255),
	`yearsOfExperience` int,
	`jobTitle` varchar(255),
	`schoolName` varchar(255),
	`educationDepartment` varchar(255),
	`contactEmail` varchar(320),
	`contactPhone` varchar(20),
	`profileImage` varchar(512),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `principal_data_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`reportType` enum('principal_achievement','quality','institutional_excellence','award_submission') NOT NULL,
	`arabicReportType` varchar(255) NOT NULL,
	`title` varchar(255) NOT NULL,
	`content` longtext,
	`generatedDate` timestamp DEFAULT (now()),
	`lastModified` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `reports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `risk_management` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`sectionId` int NOT NULL,
	`riskNumber` varchar(50) NOT NULL,
	`riskDescription` text NOT NULL,
	`riskType` varchar(255),
	`probability` enum('low','medium','high') NOT NULL,
	`impact` enum('low','medium','high') NOT NULL,
	`severity` varchar(50),
	`preventiveMeasures` text,
	`treatmentPlan` text,
	`responsible` varchar(255),
	`reviewDate` timestamp,
	`riskStatus` enum('open','in_progress','closed') DEFAULT 'open',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `risk_management_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`arabicName` varchar(255) NOT NULL,
	`description` text,
	`order` int NOT NULL,
	`icon` varchar(100),
	`color` varchar(20),
	`completionPercentage` decimal(5,2) DEFAULT '0',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `updates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`updateType` varchar(100) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`relatedId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `updates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`openId` varchar(64),
	`name` text,
	`username` varchar(64) NOT NULL,
	`email` varchar(320),
	`passwordHash` varchar(255) NOT NULL,
	`loginMethod` varchar(64) NOT NULL DEFAULT 'local',
	`role` enum('user','admin') NOT NULL DEFAULT 'user',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`lastSignedIn` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_openId_unique` UNIQUE(`openId`),
	CONSTRAINT `users_username_unique` UNIQUE(`username`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
