# Veles | Phase 0.2

Open docs/index.html. Each course card links to private GitHub materials and a public assignment. The Assignments tab lists all tasks. Individual workspaces are optional and require additional provisioning. Sign in on GitHub opens github.com in a separate tab. Return to Veles to follow a workspace link. Already signed in? Open the workspace directly. GitHub checks the current account and any organization access requirements. Pages always shows a public view. It never requests credentials, stores tokens or determines the current visitor's identity.

## Configure course access

Use a dedicated private organization repository for shared material in each course. Create course-algorithms and course-databases under veles-lms. Keep organization base permissions at None. Set the following standard repository roles independently on each hub, using teams or direct access.

| Course role | GitHub hub role | Additional grants to provision separately |
|---|---|---|
| Admin | Admin | Manage the course repositories explicitly |
| Teacher | Write or Maintain | Write to staff, assigned workspaces and released results |
| Non-editing teacher | Triage | Read on assigned workspaces for feedback. No staff ledger or result edits |
| Student | Read | Write to own workspace and read own results |
| Visitor | No access | Public lessons only |

Example: give Alex Read on course-algorithms and Write on course-databases. Check both using Alex's GitHub account. Organization owners are administrators everywhere, so use a non-owner for the test. Review inherited team permissions. Triage can manage some issues and pull requests but cannot push course files. Treat this as a course moderator who can comment, without grade editing for this pilot. To delegate grading later, use a separate restricted grading repository.

Everyone enrolled can see shared course content and may see other participants. Keep all personal records out of the hubs. Use alg-CODE or db-CODE for individual work and append -results for released grades. Use alg-staff or db-staff for restricted records. Configure each repository separately. Hub access never automatically provisions or revokes related grants. Disable Actions on the private pilot repositories. Test removal across all repositories. The two Veles hubs are linked in docs/course.js. For a new installation set hubsReady to false until your hubs are ready.

## What is verified

Run node --test tests/*.mjs with Node 24. Tests use simulated GitHub replies and a simulated page. auth/roles.js is a reference resolver for a future authenticated client, outside the published docs folder. It reads /user then checks the exact role_name for that account in each private course hub. Unverified access displays at most visitor capabilities. No role from this code grants GitHub privileges. The pilot owner confirmed one outside collaborator has Read in Algorithms and Write in Databases. Student-side actions have not been independently tested. The older audit/check.mjs covers only the original Algorithms pilot matrix. It does not cover hubs, Databases or non-editing teacher grants. Review these manually.

- [Repository roles](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization)
- [Effective repository permissions](https://docs.github.com/en/rest/collaborators/collaborators#get-repository-permissions-for-a-user)

---

# Veles | Phase 0

**Decision** — Host public lessons and navigation on GitHub Pages. Keep every authenticated operation on github.com. No external service, proxy, database, OAuth callback, shared token or login form. This is a working navigation prototype and an access audit, with manual provisioning. There is no live deployment included.

## Try it locally

Open docs/index.html. Choose Algorithms and enter k7p4b2 to preview the destinations. This is a fictional workspace code. Inspect the links without following them until you have a pilot organization. The page never looks up an account or verifies a code. It does not create repositories. No installation is needed for students.

## Trust boundaries

1. Anyone may read the entire public Veles repository. Publish only public material. Pages serves HTML, JavaScript and CSS with no third-party resources. The page constructs fixed github.com links and makes no API requests. The organization and code are used in memory. Destination names can appear in browser history, so use random codes unrelated to personal information.
2. Opening a destination passes control to GitHub. GitHub authenticates the visitor using its own session and enforces repository access. Sign in on github.com with the invited account, accept invitations there and complete any required organization SSO. A private link can return 404 for the wrong account. Signing out happens on GitHub. Pages cannot identify the visitor, show private grades inline or supply a personal dashboard.
3. A public OAuth client cannot conceal a client secret. GitHub documents a required secret on the web token exchange even with PKCE. REST CORS support does not establish support for browser token exchange. Device flow targets headless clients and is outside this pilot. Never ship a secret in a Pages build, collect student tokens, or use Actions logs or Issues as an authentication relay.
4. Use one organization for the pilot. Its owners are trusted with every record. Keep the student's personal Veles portfolio independent. Students manually copy only selected files into the course repository. Git branches and folders do not isolate readers. A course code identifies the course and a workspace code selects a repository. Neither authenticates anyone.
5. The staff ledger is authoritative. Record numeric GitHub account IDs, repository ID, assignment ID, PR number, reviewed head SHA, GitHub timestamp, rubric version, decision, grader ID and revision. Save a copy of the reviewed submission in staff storage when retention is required. A SHA alone does not preserve deleted work. Corrections append a new decision. This history is auditable but privileged users can rewrite it.

## Pilot access matrix

| Organization repository | Owner | Course teacher | Assigned student | Other student |
|---|---|---|---|---|
| Veles (public portal) | Admin | Read | Read | Read |
| alg-staff (roster, grading ledger and private rubrics) | Admin | Write | None | None |
| alg-CODE (one student's submissions) | Admin | Write | Write | None |
| alg-CODE-results (one student's released results) | Admin | Write | Read | None |

All but the portal must be private, standalone repositories. One class of N students requires 2N + 2 repositories. This buys simple isolation at the cost of manual setup. Only owners manage access in this pilot. Assistants get no access by default. For future group work use one shared submission repo per group and keep individual results separate. Read allows copying and some interaction. Only staff commits on the results default branch represent official decisions.

## Provision a test class

Use synthetic work only until the live checks pass. Use one teacher who is the organization owner and two distinct test students. If the owner teaches, omit them from the teachers array. Add any separate instructors as teachers.

1. Choose a dedicated organization. Set organization base permissions to **None**. Restrict repository creation and invitations to owners where available. Review teams, inherited grants, installed apps, deploy keys, pending invitations and private forking. Disable private forking. Do not mix unrelated owners or broad staff teams into this organization.
2. Create public Veles. Commit this directory's contents at its root. Check the organization in docs/course.js (currently veles-lms). In Settings → Pages publish main, /docs. Review all source files before publishing. Keep the real roster entirely outside this checkout, including its Git history.
3. Create alg-staff and one pair of repositories for each student using a distinct 6–12 character lowercase alphanumeric code. Initialize main with a README. Disable Actions on the private repositories, remove inherited secrets and do not enable Pages. Do not give the student admin access. Assign the matrix roles and confirm acceptance. Use the private invitations to convey the repository name containing the code.
4. Put the roster in alg-staff. Map stable numeric account IDs to codes after confirming identity with the instructor. Add teachers only to courses they teach. Prefer direct grants for the pilot. A student can change main, close or merge a PR, or revise a branch in their workspace. None of these events awards credit.
5. Review the exact PR revision on github.com. For the pilot the teacher manually records the accepted revision and time. No automatic deadline enforcement is claimed. Keep teacher notes in alg-staff. Publish only the individual release in the corresponding results repository. Keep every file and historical revision there suitable for that student. Never reuse a workspace or results repo for a different student.
6. On withdrawal remove direct and team access, check inherited access again and test the old URLs. Update the private roster and archive retired repositories according to institutional retention rules. Revocation cannot recall copies already downloaded.

## Optional read-only audit

Run locally as the organization owner with Node 22+ and no packages. This is a one-off administrative check, never a service. Copy audit/example.json outside the public checkout. Replace every example ID and code. List all trusted owners. Use the full active roster. Supply GH_TOKEN privately through the process environment with a short-lived fine-grained GitHub token limited to the organization's specified private repos and Metadata read permission. Never paste it into Pages, chat, shell history or a committed file. Clear the variable and revoke the token after checking.

    node --test tests/phase0.mjs
    node audit/check.mjs ../private-roster.json

The checker performs GET requests only. Exit 0 means the listed repositories and visible collaborator roles match the roster. Exit 1 means mismatches. Exit 2 means incomplete verification, including denied requests. Treat output as private. It checks all collaborator pages and compares effective standard roles by ID. It cannot certify unlisted repos, pending invitations, forks elsewhere, apps, keys, Actions settings, public content, exact actor identity or downloaded copies. Check these manually. A token is optional for the project and never needed for the classroom flow.

## Live acceptance checklist — pending

Use separate browser profiles. Test direct URLs, bypassing the portal. Record date, actor ID and outcome in alg-staff.

- [ ] Signed out, public lesson loads and all private paths deny access.
- [ ] Student A opens their workspace, commits on hw/01, opens a PR and revises it. Teacher sees both revisions.
- [ ] Student B cannot read A's workspace, PR, raw files, history or results, even with A's code. Repeat in reverse.
- [ ] Neither student can open alg-staff or push a change to their own results main branch. Check that the actual branch stayed unchanged.
- [ ] Teacher records one revision in alg-staff and releases a result. A sees only A's grade. A later push or self-merge changes no official grade.
- [ ] Remove B, then verify private links fail for B while A retains access. Check retired repos separately.
- [ ] Inspect published files for private data. Verify Actions disabled and no accidental access from teams, apps or keys.

Do not use real student records before these checks and institutional approval for the data handling. Future automation must run in a staff-controlled context. Keep any credentials away from submitted code. Neither grading automation nor AI is enabled in Phase 0.

## GitHub references

- [Static Pages hosting](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [OAuth exchange, PKCE and device flow](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps)
- [Public client limitations](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/best-practices-for-creating-an-oauth-app)
- [Organization roles and inherited permissions](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization)
- [Collaborator API and token permissions](https://docs.github.com/en/rest/collaborators/collaborators)
