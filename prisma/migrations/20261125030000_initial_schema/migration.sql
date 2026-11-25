-- CreateTable
CREATE TABLE `members` (
    `id` VARCHAR(30) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `members_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `jobdesks` (
    `id` VARCHAR(30) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `description` VARCHAR(500) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `jobdesks_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `admins` (
    `id` VARCHAR(30) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `email` VARCHAR(254) NOT NULL,
    `oauth_open_id` VARCHAR(191) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `admins_email_key`(`email`),
    UNIQUE INDEX `admins_oauth_open_id_key`(`oauth_open_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `activity_periods` (
    `id` VARCHAR(30) NOT NULL,
    `name` VARCHAR(160) NOT NULL,
    `starts_at` DATETIME(3) NOT NULL,
    `ends_at` DATETIME(3) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `activity_periods_name_key`(`name`),
    INDEX `activity_periods_starts_at_idx`(`starts_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `aspirations` (
    `id` VARCHAR(30) NOT NULL,
    `sender_member_id` VARCHAR(30) NULL,
    `is_anonymous` BOOLEAN NOT NULL DEFAULT true,
    `target_type` ENUM('INDIVIDUAL', 'JOBDESK', 'COUNCIL', 'GENERAL') NOT NULL,
    `target_member_id` VARCHAR(30) NULL,
    `target_jobdesk_id` VARCHAR(30) NULL,
    `category` ENUM('VENT', 'CRITICISM', 'SUGGESTION', 'EVALUATION', 'APPRECIATION') NOT NULL,
    `message` TEXT NOT NULL,
    `expectation` TEXT NULL,
    `status` ENUM('NOT_REVIEWED', 'IN_REVIEW', 'FOLLOWED_UP', 'ARCHIVED') NOT NULL DEFAULT 'NOT_REVIEWED',
    `activity_period_id` VARCHAR(30) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `aspirations_created_at_idx`(`created_at` DESC),
    INDEX `aspirations_status_created_at_idx`(`status`, `created_at` DESC),
    INDEX `aspirations_category_created_at_idx`(`category`, `created_at` DESC),
    INDEX `aspirations_target_type_created_at_idx`(`target_type`, `created_at` DESC),
    INDEX `aspirations_sender_member_id_idx`(`sender_member_id`),
    INDEX `aspirations_target_member_id_idx`(`target_member_id`),
    INDEX `aspirations_target_jobdesk_id_idx`(`target_jobdesk_id`),
    INDEX `aspirations_activity_period_id_idx`(`activity_period_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `aspiration_notes` (
    `id` VARCHAR(30) NOT NULL,
    `aspiration_id` VARCHAR(30) NOT NULL,
    `admin_id` VARCHAR(30) NOT NULL,
    `note` TEXT NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `aspiration_notes_aspiration_id_created_at_idx`(`aspiration_id`, `created_at`),
    INDEX `aspiration_notes_admin_id_idx`(`admin_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `aspiration_status_history` (
    `id` VARCHAR(30) NOT NULL,
    `aspiration_id` VARCHAR(30) NOT NULL,
    `admin_id` VARCHAR(30) NOT NULL,
    `from_status` ENUM('NOT_REVIEWED', 'IN_REVIEW', 'FOLLOWED_UP', 'ARCHIVED') NULL,
    `to_status` ENUM('NOT_REVIEWED', 'IN_REVIEW', 'FOLLOWED_UP', 'ARCHIVED') NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `aspiration_status_history_aspiration_id_created_at_idx`(`aspiration_id`, `created_at`),
    INDEX `aspiration_status_history_admin_id_created_at_idx`(`admin_id`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `aspirations` ADD CONSTRAINT `aspirations_sender_member_id_fkey` FOREIGN KEY (`sender_member_id`) REFERENCES `members`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `aspirations` ADD CONSTRAINT `aspirations_target_member_id_fkey` FOREIGN KEY (`target_member_id`) REFERENCES `members`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `aspirations` ADD CONSTRAINT `aspirations_target_jobdesk_id_fkey` FOREIGN KEY (`target_jobdesk_id`) REFERENCES `jobdesks`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `aspirations` ADD CONSTRAINT `aspirations_activity_period_id_fkey` FOREIGN KEY (`activity_period_id`) REFERENCES `activity_periods`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `aspiration_notes` ADD CONSTRAINT `aspiration_notes_aspiration_id_fkey` FOREIGN KEY (`aspiration_id`) REFERENCES `aspirations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `aspiration_notes` ADD CONSTRAINT `aspiration_notes_admin_id_fkey` FOREIGN KEY (`admin_id`) REFERENCES `admins`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `aspiration_status_history` ADD CONSTRAINT `aspiration_status_history_aspiration_id_fkey` FOREIGN KEY (`aspiration_id`) REFERENCES `aspirations`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `aspiration_status_history` ADD CONSTRAINT `aspiration_status_history_admin_id_fkey` FOREIGN KEY (`admin_id`) REFERENCES `admins`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- Enforce privacy and target integrity even if data is written outside the application API.
ALTER TABLE `aspirations`
  ADD CONSTRAINT `aspirations_anonymous_sender_check`
  CHECK ((`is_anonymous` = TRUE AND `sender_member_id` IS NULL) OR (`is_anonymous` = FALSE AND `sender_member_id` IS NOT NULL));

ALTER TABLE `aspirations`
  ADD CONSTRAINT `aspirations_target_shape_check`
  CHECK (
    (`target_type` = 'INDIVIDUAL' AND `target_member_id` IS NOT NULL AND `target_jobdesk_id` IS NULL)
    OR (`target_type` = 'JOBDESK' AND `target_member_id` IS NULL AND `target_jobdesk_id` IS NOT NULL)
    OR (`target_type` IN ('COUNCIL', 'GENERAL') AND `target_member_id` IS NULL AND `target_jobdesk_id` IS NULL)
  );
