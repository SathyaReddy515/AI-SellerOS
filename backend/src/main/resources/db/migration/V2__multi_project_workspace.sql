-- AI SellerOS PostgreSQL Migration Schema V2: Multi-Project Workspace Isolation & Review Persistence

-- Seed default enterprise organization so workspace projects resolve cleanly without FK errors
INSERT INTO organizations (id, name, plan)
VALUES ('00000000-0000-0000-0000-000000000001', 'NordicApex Global Brands', 'ENTERPRISE')
ON CONFLICT (id) DO NOTHING;

-- Projects Workspace Table
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    type VARCHAR(50) NOT NULL DEFAULT 'e-commerce',
    industry VARCHAR(120),
    icon VARCHAR(64),
    color VARCHAR(64),
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, ARCHIVED, DRAFT
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_opened_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Add project_id isolation column to catalogs, products, knowledge_chunks
ALTER TABLE catalogs ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE CASCADE;
ALTER TABLE products ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE CASCADE;
ALTER TABLE knowledge_chunks ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE CASCADE;

-- Review Tasks Table (Persistent HITL AI Review Queue scoped by project_id)
CREATE TABLE IF NOT EXISTS review_tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    product_id UUID,
    field_key VARCHAR(120) NOT NULL,
    field_name VARCHAR(255) NOT NULL,
    original_value TEXT,
    ai_value TEXT NOT NULL,
    confidence NUMERIC(5, 2) NOT NULL,
    confidence_level VARCHAR(20) NOT NULL DEFAULT 'low',
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED, EDITED
    decision_reason TEXT,
    reviewed_by VARCHAR(255),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE review_tasks ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE CASCADE;
ALTER TABLE review_tasks ADD COLUMN IF NOT EXISTS decision_reason TEXT;
ALTER TABLE review_tasks ADD COLUMN IF NOT EXISTS reviewed_by VARCHAR(255);
ALTER TABLE review_tasks ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP WITH TIME ZONE;

-- Immutable Review Audit History Table
CREATE TABLE IF NOT EXISTS review_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    review_task_id UUID NOT NULL REFERENCES review_tasks(id) ON DELETE CASCADE,
    product_id UUID,
    sku VARCHAR(100),
    product_name VARCHAR(500),
    field_key VARCHAR(120) NOT NULL,
    field_name VARCHAR(255) NOT NULL,
    action VARCHAR(30) NOT NULL, -- APPROVED, REJECTED, EDITED, REOPENED
    previous_value TEXT,
    resolved_value TEXT NOT NULL,
    reason TEXT,
    reviewed_by VARCHAR(255),
    reviewed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Project-Scoped E-Commerce Attribute Mappings
CREATE TABLE IF NOT EXISTS ecommerce_mappings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    channel VARCHAR(50) NOT NULL, -- Amazon, Shopify, Walmart, eBay
    canonical_field VARCHAR(150) NOT NULL,
    target_field VARCHAR(150) NOT NULL,
    target_type VARCHAR(80) NOT NULL,
    transformation_rule VARCHAR(60) NOT NULL DEFAULT 'DIRECT',
    custom_formula TEXT,
    is_mandatory BOOLEAN DEFAULT FALSE,
    status VARCHAR(30) NOT NULL DEFAULT 'MAPPED',
    last_modified TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Project-Scoped E-Commerce Mapping Audit History
CREATE TABLE IF NOT EXISTS mapping_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    channel VARCHAR(50) NOT NULL,
    action VARCHAR(50) NOT NULL, -- CREATED, UPDATED, DELETED, RESET
    summary TEXT NOT NULL,
    changed_by VARCHAR(255),
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for fast project-scoped isolation queries
CREATE INDEX IF NOT EXISTS idx_projects_org ON projects(organization_id);
CREATE INDEX IF NOT EXISTS idx_catalogs_project ON catalogs(project_id);
CREATE INDEX IF NOT EXISTS idx_products_project ON products(project_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_project ON knowledge_chunks(project_id);
CREATE INDEX IF NOT EXISTS idx_review_tasks_project_status ON review_tasks(project_id, status);
CREATE INDEX IF NOT EXISTS idx_review_history_project ON review_history(project_id);
CREATE INDEX IF NOT EXISTS idx_mappings_project_channel ON ecommerce_mappings(project_id, channel);
