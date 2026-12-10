# SCRUM-205 — Manual Playlist HTTP Validation Against MySQL

## Purpose
Verify Playlist API behavior against a real MySQL 8.4 database, including HTTP responses, persistent database changes, and preservation of existing catalog and fixture data.

## Test Environment
- Repository revision: 27e5bd2 (origin/main)
- Backend: ASP.NET Core, Development environment
- API: http://localhost:5072
- Database: MySQL 8.4
- Isolated test database: soundwave-seed-test (port 3307)
- Development API user ID: 1001
- Existing SCRUM-185 fixture owner ID: 1

All tests used an isolated database. The original development MySQL container on port 3306 was preserved.

## Catalog and Fixture Preparation

Official catalog seed: database/seeds/002_dev_seed.sql

Verified database contents:
- Artists: 20
- Albums: 40
- Tracks: 120

Official tracks used:
- ID 1: Midnight Drive
- ID 2: Neon Rain
- ID 3: City Lights
- ID 4: Ocean Static

SCRUM-185 fixture results:
- Empty Playlist: 0 tracks
- Basic Playlist: 3 tracks
- Ordered Playlist: 4 tracks

Ordered Playlist positions:
1. Ocean Static (ID 4)
2. City Lights (ID 3)
3. Neon Rain (ID 2)
4. Midnight Drive (ID 1)

Result: PASS

## HTTP and Database Validation

### TC-01: GET Playlists
Request: GET /api/playlists
Expected: HTTP 200, empty list for development user 1001
Actual: HTTP 200, []
Result: PASS

### TC-02: Create Playlist
Request: POST /api/playlists
Body:
{"name":"SCRUM-205 Official Seed QA","description":"HTTP validation against isolated MySQL with official catalog seed."}

Expected: HTTP 201
Actual: HTTP 201, new playlist ID 4

Database verification:
- Playlist ID: 4
- Owner ID: 1001
- Name: SCRUM-205 Official Seed QA
- Existing fixture playlists 1, 2, 3 remained present

Result: PASS

### TC-03: Add First Track
Request: POST /api/playlists/4/tracks
Body: {"trackId":1}

Actual: HTTP 200
Response: {"id":1,"title":"Midnight Drive","position":1}

MySQL confirmed track ID 1 at position 1.
Result: PASS

### TC-04: Add Second Track
Request: POST /api/playlists/4/tracks
Body: {"trackId":2}

Actual: HTTP 200
Response: {"id":2,"title":"Neon Rain","position":2}

MySQL confirmed:
- Position 1: Midnight Drive
- Position 2: Neon Rain

Result: PASS

### TC-05: Remove Track
Request: DELETE /api/playlists/4/tracks/2
Actual: HTTP 204

MySQL after removal:
- Track ID 1 remained at position 1
- Track ID 2 was absent from playlist 4
- Catalog track IDs 1 and 2 remained intact

Result: PASS

### TC-06: Re-add Track
Request: POST /api/playlists/4/tracks
Body: {"trackId":2}

Actual: HTTP 200
Response: {"id":2,"title":"Neon Rain","position":2}
Result: PASS

### TC-07: Reorder Tracks
Request: PUT /api/playlists/4/tracks/reorder
Body: {"trackIds":[2,1]}

Actual: HTTP 204

MySQL after reorder:
- Position 1: Neon Rain (ID 2)
- Position 2: Midnight Drive (ID 1)

Result: PASS

### TC-08: Update Playlist
Request: PUT /api/playlists/4
Body:
{"name":"SCRUM-205 Updated QA Playlist","description":"Updated during official seed MySQL persistence testing."}

Actual: HTTP 200

MySQL confirmed:
- ID: 4
- Owner ID: 1001
- Updated name and description persisted

Result: PASS

### TC-09: Delete Playlist
Request: DELETE /api/playlists/4
Actual: HTTP 204

MySQL confirmed:
- Playlist ID 4 no longer existed
- Remaining playlist-track associations for ID 4: 0
- SCRUM-185 fixture playlists remained unchanged in track counts (0, 3, 4)

Result: PASS

## Observations

The original local database contained only 2 artists, 2 albums, and 2 tracks, including manually created development data.

The repository provides a larger official catalog seed, but Docker initialization loads only the schema and the Makefile seed target executes only 001_dev_seed.sql.

The official catalog seed and SCRUM-185 fixture executed successfully in a separate clean MySQL environment.

No functional API defects were observed in the tested positive-path scenarios.

The shared developer seed-loading procedure may need clarification for consistent environment setup.

## Limitations

- HTTP tests were executed in a local Development environment with a fixed user ID.
- Production authentication was not validated.
- Negative-path and multi-user security tests are outside the scope of this manual validation record.
- The original local database on port 3306 was not replaced.
- This report summarizes observed terminal results; separate raw logs or screenshots have not yet been attached.

## Conclusion

Result: PASS for the manual Playlist API CRUD, track membership, reorder, and MySQL persistence scenarios listed above.

All tests used the isolated MySQL environment and preserved the existing SCRUM-185 fixture data.

Jira: SCRUM-205
Test date: December 3, 2026 (Pacific Time)
