-- AI SellerOS Review Tasks Table Migration V2
CREATE TABLE IF NOT EXISTS review_tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    field_key VARCHAR(100) NOT NULL,
    field_name VARCHAR(255) NOT NULL,
    original_value TEXT,
    ai_value TEXT NOT NULL,
    confidence NUMERIC(5, 2) NOT NULL,
    confidence_level VARCHAR(20) NOT NULL DEFAULT 'low',
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED, EDITED
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_review_tasks_org ON review_tasks(organization_id);
CREATE INDEX idx_review_tasks_status ON review_tasks(status);
