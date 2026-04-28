# ARCH Protocol Implementation

This project follows the ARCH (Active Repository Control & Hierarchy) protocol.

## Core Rules
1. **Implicit Promotion**: IDEAs are promoted to tasks in the `tasks/` directory.
2. **Atomic Commits**: One logical change per commit, tagged with `[TASK-XXX]`.
3. **Focus Locking**: Only one task can be `IN_PROGRESS` or have `Focus: yes` at a time.
4. **Verifiable AC**: Acceptance Criteria must be checked off before status: DONE.

## Directory Roles
- `tasks/`: Active development units.
- `docs/`: Long-term technical documentation.
- `refinement/`: Drafts and non-promoted ideas.
- `archive/`: Historical record of completed tasks.
- `kaizen/`: Process improvements and learning logs.
