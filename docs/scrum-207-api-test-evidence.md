# SCRUM-207 — API Test Evidence and Defect Retests

## 1. Overview

Tester: Geon Ko
Project: Soundwaves — CPSC 491
Sprint: 5
Parent Jira: SCRUM-112
Task: SCRUM-207
Execution date: December 3, 2026
Branch: scrum-207-api-evidence-retests

Objective:
Consolidate backend HTTP/API test evidence, verify regression results,
document known limitations, and confirm the implemented Sprint 5 scope.

Testing ownership:
- Geon: HTTP contract, API integration, MySQL validation, evidence
- Eduardo: Backend service/unit tests and automated regression/CI
- Teyen: Database integrity and fixtures
- Derrick: Full-system E2E testing

## 2. Test Environment

Automated tests:
- Framework: .NET 10 / ASP.NET Core / xUnit
- Test project: backend/Soundwaves.Api.Tests
- Playlist integration tests use isolated test fixtures
- These automated results do not establish production MySQL behavior

Manual integration evidence:
- SCRUM-205 isolated Docker MySQL instance, port 3307
- Development backend API: http://localhost:5072
- Development test user ID: 1001
- Official catalog seed: 20 artists, 40 albums, 120 tracks
- Separate playlist test fixtures
- No production environment tested

## 3. Automated Test Execution Summary

| Test group | Expected | Actual | Result |
|---|---|---|---|
| Playlist HTTP and security tests | All selected tests pass | 20 passed, 0 failed, 0 skipped | PASS |
| Complete backend regression | All backend tests pass | 164 passed, 0 failed, 0 skipped | PASS |

Execution date: 2026-12-03

Playlist test command:
dotnet test backend/Soundwaves.Api.Tests/Soundwaves.Api.Tests.csproj --filter "FullyQualifiedName~PlaylistApiIntegrationTests|FullyQualifiedName~PlaylistSecurityIntegrationTests" --no-restore

Full regression command:
dotnet test backend/Soundwaves.Api.Tests/Soundwaves.Api.Tests.csproj --no-restore

Note: The 20 selected tests are included in the 164 total tests,
not additional tests.

## 4. HTTP Integration Test Matrix

The following scenarios were identified in the current automated test code.
The actual outcome for each is supported by the passing filtered suite.
The individual response expectations are based on test names;
specific assertions remain in the source files.

| ID | Scenario | Expected | Actual | Result |
|---|---|---|---|---|
| API-01 | Create playlist | HTTP 201 | Test passed | PASS |
| API-02 | List created playlist | Created playlist returned | Test passed | PASS |
| API-03 | Get playlist by ID | HTTP 200 | Test passed | PASS |
| API-04 | Update playlist | Updated data returned | Test passed | PASS |
| API-05 | Get missing playlist | HTTP 404 | Test passed | PASS |
| API-06 | Create playlist with empty name | HTTP 400 | Test passed | PASS |
| API-07 | Add valid track | HTTP 200 | Test passed | PASS |
| API-08 | Add invalid track ID | HTTP 400 | Test passed | PASS |
| API-09 | Add track to missing playlist | HTTP 404 | Test passed | PASS |
| API-10 | Add missing catalog track | HTTP 404 | Test passed | PASS |
| API-11 | Add duplicate track | HTTP 409 | Test passed | PASS |
| API-12 | Remove existing track | HTTP 204 | Test passed | PASS |
| API-13 | Remove nonexistent association | HTTP 404 | Test passed | PASS |
| SEC-01 | Unauthenticated playlist requests | HTTP 401 | Test passed | PASS |
| SEC-02 | Other-user playlist operations | Access denied according to contract | Parameterized tests passed | PASS |

Evidence:
- backend/Soundwaves.Api.Tests/PlaylistApiIntegrationTests.cs
- backend/Soundwaves.Api.Tests/PlaylistSecurityIntegrationTests.cs
- docs/playlist-api-contract.md

Security test methods include parameterized cases; the total
executed case count is 20 rather than 15 method declarations.

## 5. Manual MySQL Integration Evidence — SCRUM-205

Execution: Previous Sprint 5 SCRUM-205 validation session
Environment: Isolated Docker MySQL / Development ASP.NET Core API

| ID | Scenario | Expected | Actual | Result |
|---|---|---|---|---|
| DB-01 | GET user playlists | HTTP 200, initial empty list | HTTP 200, empty list | PASS |
| DB-02 | Create playlist | HTTP 201 and persisted record | HTTP 201, record persisted | PASS |
| DB-03 | Add first catalog track | HTTP 200, position 1 | HTTP 200, position 1 persisted | PASS |
| DB-04 | Add second catalog track | HTTP 200, position 2 | HTTP 200, position 2 persisted | PASS |
| DB-05 | Remove playlist track | HTTP 204, catalog track preserved | HTTP 204, membership removed | PASS |
| DB-06 | Re-add track | HTTP 200, membership restored | HTTP 200, position 2 | PASS |
| DB-07 | Reorder playlist tracks | HTTP 204, new positions persisted | HTTP 204, reordered records verified | PASS |
| DB-08 | Update playlist | HTTP 200, changes persisted | HTTP 200, database updated | PASS |
| DB-09 | Delete playlist | HTTP 204, relationships cleaned | HTTP 204, fixture records preserved | PASS |

Evidence:
- SCRUM-205 manual HTTP/MySQL validation report
- Branch: scrum-205-mysql-http-validation
- Evidence commit: 83626a2
- SCRUM-205 PR: Open, awaiting approval/merge
- Report path on SCRUM-205 branch:
  backend-database/database/scripts/SCRUM-205_mysql_http_validation.md

The SCRUM-205 report is on a separate feature branch and
must not be described as merged until its PR is merged.

## 6. Defect and Retest History

### ENV-01 — Missing development user fixture

Initial observed behavior:
Playlist creation returned HTTP 500 when user ID 1001
was missing from the local development MySQL database.

Remediation:
Development test user was inserted into local fixture data.

Retest:
Playlist create, retrieve, update and persistence passed.

Classification:
Local test environment/fixture issue.
No verified code-fix PR or separate defect Jira ID recorded.

### ENV-02 — Streaming media mapping mismatch

Initial observed behavior:
Streaming request returned HTTP 404 because the stored audio
path did not match the expected local media mapping.

Remediation:
Local database file-path mapping was corrected.

Retest:
Full streaming HTTP 200 and range request HTTP 206 passed
in the previous manual validation session.

Classification:
Local test-data mapping issue.
No verified code-fix PR or separate defect Jira ID recorded.

These are historical environment issues, not confirmed
outstanding backend code defects. Do not invent fix PR links.

## 7. Jira / GitHub Traceability

- SCRUM-112: Parent Playlist and Library API testing
- SCRUM-203: Playlist HTTP integration coverage, PR #105
- SCRUM-204: Playlist ownership/security coverage, PR #106
- SCRUM-205: Manual MySQL-backed HTTP validation
- SCRUM-207: Evidence consolidation and defect retests
- Backend main regression: 164/164 PASS on 2026-12-03

The current local execution results are documented here.
Attach the relevant GitHub PR and CI run URLs in Jira.

## 8. Scope Boundaries and Unverified Items

| Item | Status | Explanation |
|---|---|---|
| Implemented playlist CRUD | Verified | Automated and manual evidence |
| Playlist track membership | Verified | Automated and manual evidence |
| Playlist reorder persistence | Verified | Manual MySQL evidence |
| Playlist security scenarios | Verified in automated test environment | Not production authentication |
| User Library/Favorites HTTP API | NOT TESTED | Endpoint not found; final scope confirmation pending |
| Production authentication | NOT TESTED | No production auth environment used |
| Team-wide system E2E | NOT CLAIMED | Derrick owns cross-layer E2E |
| SCRUM-205 PR merge | PENDING | Open PR awaiting review |

The Sprint 5 planning draft required team approval before
Favorites-specific API features could be treated as committed.
SCRUM-173 documented an initial backend inventory but did
not establish that Favorites implementation was completed
or officially deferred.

## 9. SCRUM-112 Final Scope Confirmation

Confirmed tested scope:
- Implemented playlist CRUD
- Playlist-track add/remove/reorder
- Negative and authorization cases in automated tests
- MySQL persistence and fixture preservation in manual tests

Pending confirmation:
- Whether separate User Library/Favorites endpoints were
  officially deferred from Sprint 5

SCRUM-112 Jira should reference this report and the supporting
test PRs. Final closure statements must preserve the limits above.

## 10. Conclusion

PASS: 20/20 selected Playlist HTTP/Security tests.
PASS: 164/164 complete backend regression tests.
PASS: Nine documented manual MySQL-backed API scenarios
from SCRUM-205.

No failures were recorded in the latest automated executions.
Historical local fixture issues were corrected and retested.

User Library/Favorites scope remains pending confirmation.
Production authentication and whole-system E2E are not claimed.

This report consolidates individually attributable API
test evidence without claiming team-wide E2E ownership.
