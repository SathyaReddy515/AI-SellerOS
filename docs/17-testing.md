# 17 — Testing Strategy & Quality Assurance

## 1. Test Automation Pyramid
- **Unit Testing**: JUnit 5 & Mockito for Java backend services; PyTest for Python AI engine endpoints.
- **Integration Testing**: Spring Boot Test with H2/Testcontainers for database repository testing.
- **Frontend E2E**: Playwright / Cypress for full end-to-end workspace flow testing.

## 2. Verification Commands
- Backend: `mvn clean test` / `mvn clean compile`
- AI Service: `python -m py_compile app/main.py app/api/endpoints.py`
- Frontend: `npm run build`
