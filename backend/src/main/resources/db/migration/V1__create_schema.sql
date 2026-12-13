CREATE TABLE departments (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(40) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    category VARCHAR(30) NOT NULL,
    short_description VARCHAR(400) NOT NULL,
    contact_email VARCHAR(160),
    contact_phone VARCHAR(40),
    operating_hours VARCHAR(160) NOT NULL,
    waiting_time VARCHAR(120) NOT NULL,
    cost VARCHAR(120) NOT NULL,
    confidentiality_policy VARCHAR(500) NOT NULL,
    first_ten_minutes VARCHAR(600) NOT NULL,
    next_step VARCHAR(300) NOT NULL,
    verification_status VARCHAR(20) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    zero_wait_bridge BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER NOT NULL,
    keywords VARCHAR(400) NOT NULL,
    CONSTRAINT departments_category_check CHECK (category IN (
        'ACADEMIC_STRESS', 'WELLBEING', 'FINANCIAL', 'ACCOMMODATION',
        'PERSONAL', 'HEALTH', 'CAREER', 'OTHER')),
    CONSTRAINT departments_verification_check CHECK (verification_status IN (
        'ILLUSTRATIVE', 'VERIFIED', 'NEEDS_UPDATE'))
);

CREATE TABLE department_services (
    department_id BIGINT NOT NULL REFERENCES departments (id) ON DELETE CASCADE,
    service VARCHAR(160) NOT NULL
);

CREATE INDEX idx_department_services_department ON department_services (department_id);

CREATE TABLE department_tags (
    department_id BIGINT NOT NULL REFERENCES departments (id) ON DELETE CASCADE,
    tag VARCHAR(40) NOT NULL
);

CREATE INDEX idx_department_tags_department ON department_tags (department_id);

CREATE TABLE support_requests (
    id UUID PRIMARY KEY,
    request_id VARCHAR(12) NOT NULL UNIQUE,
    tracking_token_hash VARCHAR(100) NOT NULL,
    department_id BIGINT NOT NULL REFERENCES departments (id),
    request_category VARCHAR(30) NOT NULL,
    status VARCHAR(20) NOT NULL,
    synthetic BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT support_requests_status_check CHECK (status IN (
        'SUBMITTED', 'RECEIVED', 'IN_PROGRESS', 'ACTION_REQUIRED', 'RESOLVED')),
    CONSTRAINT support_requests_category_check CHECK (request_category IN (
        'ACADEMIC_STRESS', 'WELLBEING', 'FINANCIAL', 'ACCOMMODATION',
        'PERSONAL', 'HEALTH', 'CAREER', 'OTHER'))
);

CREATE INDEX idx_support_requests_department ON support_requests (department_id);
CREATE INDEX idx_support_requests_created_at ON support_requests (created_at);

CREATE TABLE request_status_events (
    id UUID PRIMARY KEY,
    request_id UUID NOT NULL REFERENCES support_requests (id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL,
    note VARCHAR(200),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT request_status_events_status_check CHECK (status IN (
        'SUBMITTED', 'RECEIVED', 'IN_PROGRESS', 'ACTION_REQUIRED', 'RESOLVED'))
);

CREATE INDEX idx_status_events_request ON request_status_events (request_id);
