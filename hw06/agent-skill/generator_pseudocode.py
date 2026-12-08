"""
Pseudocode for the Autonomous AI-Driven API Test Generator Agent Skill (HW06 - G9.5 Create Level)
Mode: Zero-Human-Intervention End-to-End Pipeline
Author: Student ID 23120183

Key Architectural Decisions:
1. Fully autonomous: NO blocking human pause between Spec -> Generate -> Audit -> Extend -> Execute -> Report.
2. Critic-Loop replaces manual review pause: an isolated Critic agent checks generated TCs against
   README.md (Source of Truth) and auto-repairs INVALID/INCOMPLETE cases until clean.
3. Black-box constraint preserved: backend/server.js is LOCKED until AFTER Newman execution finishes.
4. Automated evidence capture: headless browser screenshots failing request cards from Newman HTML.
5. Token hygiene: pre-flight reads pre-authenticated OS credential helper (`gh auth token` or env)
   only when publishing GitHub Issues, falling back cleanly to `--dry-run` if offline.
"""

from dataclasses import dataclass, field
from typing import List, Dict, Optional, Tuple


@dataclass
class RuntimeConfig:
    target_endpoint: str
    student_id: str
    base_url: str = "http://localhost:3000"
    max_critic_iters: int = 2
    publish_github_issues: bool = False  # Set automatically by preflight check (gh auth / env token)


@dataclass
class ParameterSpec:
    name: str
    required: bool
    data_type: str
    constraints: List[str]
    max_length: Optional[int] = None


@dataclass
class ApiSpecModel:
    endpoint: str
    method: str
    pool: str
    feature_ids: List[str]
    auth_required: bool
    required_role: Optional[str]
    params: List[ParameterSpec]
    related_endpoints: List[str]
    security_rules: List[str]
    spec_gaps: List[str]


@dataclass
class TestCase:
    tc_id: str
    group: str
    title: str
    steps: List[Dict]
    expected_oracle: str
    read_after_write_check: Optional[str] = None
    audit_status: str = "PENDING"        # "VALID" | "INVALID" | "INCOMPLETE"
    audit_reason: str = ""
    missed_reason: str = ""              # For Adversarial Extender TCs


# ==============================================================================
# STAGE 0: PRE-FLIGHT ENV & AUTH CHECK (Runs once at start, never prompts mid-run)
# ==============================================================================
def preflight_runtime_check(target_endpoint: str, student_id: str) -> RuntimeConfig:
    """Checks dependencies and pre-authenticated GitHub credentials without prompting chat."""
    verify_files_exist(["README.md", "api_specification.md", "backend/database.js", "backend/server.js"])
    verify_cli_available(["node", "newman"])

    # Prefer OS-stored GitHub CLI credentials (`gh auth login`) or session env `GITHUB_TOKEN`
    gh_token = resolve_preauth_github_token()  # returns None if offline/unauthenticated
    return RuntimeConfig(
        target_endpoint=target_endpoint,
        student_id=student_id,
        publish_github_issues=(gh_token is not None),
    )


# ==============================================================================
# STAGE 1: SPEC PARSING (Black-Box Lock: server.js is NOT read here)
# ==============================================================================
def parse_api_spec_blackbox(config: RuntimeConfig) -> ApiSpecModel:
    readme = read_file("README.md")
    api_spec = read_file("api_specification.md")
    db_schema = read_file("backend/database.js")

    contract = extract_endpoint_contract(api_spec, config.target_endpoint)
    srs_rules = extract_fr_and_sec_rules(readme, contract.feature_ids)
    columns = extract_table_columns(db_schema, contract.entity)

    params = [
        ParameterSpec(
            name=f,
            required=is_required_in_srs(srs_rules, f),
            data_type=infer_type(contract, f, columns),
            constraints=extract_explicit_constraints(srs_rules, f),
            max_length=extract_explicit_max_length(srs_rules, f),  # None unless README specifies
        )
        for f in contract.request_fields
    ]

    return ApiSpecModel(
        endpoint=config.target_endpoint,
        method=contract.method,
        pool=contract.pool,
        feature_ids=contract.feature_ids,
        auth_required=contract.requires_auth or ("FR-12" in srs_rules),
        required_role="admin" if "FR-12" in srs_rules else None,
        params=params,
        related_endpoints=find_coupled_endpoints(api_spec, srs_rules),
        security_rules=map_applicable_sec_rules(srs_rules, contract),
        spec_gaps=detect_spec_gaps(contract, srs_rules, columns),
    )


# ==============================================================================
# STAGE 2: AUTONOMOUS STEP-BY-STEP SYNTHESIS
# ==============================================================================
def generate_initial_test_suite(spec: ApiSpecModel, student_id: str) -> List[TestCase]:
    suite: List[TestCase] = []
    suite.extend(synthesize_domain_and_bva(spec))        # Step 2: Single-Fault EP + BVA
    suite.extend(synthesize_state_transitions(spec))     # Step 3: FSM + read-after-write
    suite.extend(synthesize_security_cases(spec))        # Step 4: SEC-01..07 + FR-12 RBAC
    suite.extend(synthesize_schema_cases(spec, student_id))  # Step 5: JSON contract + X-Student-Id
    assert len(suite) >= 35, "Minimum 35 AI test cases per API"
    return suite


# ==============================================================================
# STAGE 3A: AUTONOMOUS CRITIC SELF-AUDIT LOOP (Replaces Manual Review Pause)
# ==============================================================================
def autonomous_critic_self_audit(
    raw_suite: List[TestCase],
    spec: ApiSpecModel,
    max_iters: int = 2,
) -> List[TestCase]:
    """
    Isolated Critic pass reviews raw_suite strictly against README.md (`spec`),
    detects INVALID/INCOMPLETE cases, and auto-repairs them in a bounded loop.
    """
    suite = list(raw_suite)
    for _ in range(max_iters):
        defects_found = 0
        repaired_suite: List[TestCase] = []

        for tc in suite:
            # Rule 1: Did generator invent constraints absent from README.md?
            if violates_readme_source_of_truth(tc, spec):
                tc.audit_status = "INVALID"
                tc.audit_reason = "Invented constraint absent from README.md; reverted to README oracle"
                tc = rewrite_oracle_strictly_from_spec(tc, spec)
                defects_found += 1
            # Rule 2: Did generator bundle multiple values ("null / 123") or write vague Oracles?
            elif has_bundled_inputs(tc) or has_vague_conditional_oracle(tc):
                tc.audit_status = "INCOMPLETE"
                tc.audit_reason = "Split multi-variant inputs and locked deterministic README oracle"
                repaired_suite.extend(split_and_clarify_case(tc, spec))
                defects_found += 1
                continue
            # Rule 3: Did mutating/security TC omit follow-up GET verification?
            elif mutates_state(tc) and not tc.read_after_write_check:
                tc.audit_status = "INCOMPLETE"
                tc.audit_reason = "Injected read-after-write GET verification step"
                tc.read_after_write_check = select_verify_endpoint(spec.related_endpoints)
                defects_found += 1
            else:
                tc.audit_status = "VALID"

            repaired_suite.append(tc)

        suite = repaired_suite
        if defects_found == 0:
            break

    save_markdown("07-audit-review.md", suite)
    return suite


# ==============================================================================
# STAGE 3B: AUTONOMOUS ADVERSARIAL EXTENDER (>= 5 Edge TCs Without Human)
# ==============================================================================
def autonomous_adversarial_extend(audited_suite: List[TestCase], spec: ApiSpecModel) -> List[TestCase]:
    """Synthesizes >= 5 adversarial edge cases missed by standard technique prompts."""
    extended: List[TestCase] = [
        build_parallel_race_case(spec, missed_reason="Model limitations"),
        build_cross_endpoint_boundary_case(spec, missed_reason="Characteristics of the API"),
        build_date_or_usage_lifecycle_case(spec, missed_reason="Prompt quality"),
        build_alternate_route_or_header_security_case(spec, missed_reason="Characteristics of the API"),
        build_extreme_numeric_or_business_overflow_case(spec, missed_reason="Model limitations"),
    ]
    # Run Critic check over extended cases as well so Oracles never exceed README.md
    verified_extended = [rewrite_oracle_strictly_from_spec(tc, spec) for tc in extended]
    save_markdown("08-extended-test-cases.md", verified_extended)
    return audited_suite + verified_extended


# ==============================================================================
# STAGE 4 & 5: COMPILE, EXECUTE, HEADLESS SCREENSHOTS & AUTO-PUBLISH
# ==============================================================================
def run_autonomous_skill(target_endpoint: str, student_id: str) -> Dict:
    config = preflight_runtime_check(target_endpoint, student_id)
    spec = parse_api_spec_blackbox(config)

    raw_suite = generate_initial_test_suite(spec, student_id)
    audited_suite = autonomous_critic_self_audit(raw_suite, spec, config.max_critic_iters)
    final_suite = autonomous_adversarial_extend(audited_suite, spec)

    # Compile Postman v2.1 (with global X-Student-Id header) + Data-Driven CSV
    collection = compile_postman_collection(final_suite, student_id=config.student_id)
    csv_path = compile_data_driven_csv(final_suite, spec)

    # Run clean SUT + Newman + Parallel Race Script + SQLite Dump
    newman_summary, html_report_path = execute_newman_with_clean_server(collection, csv_path, config.base_url)
    race_results = execute_parallel_concurrency_tests(config.base_url, spec)
    sqlite_dump = inspect_sqlite("backend/database.sqlite")
    restore_sqlite("backend/database.sqlite")

    # Unlock backend/server.js ONLY NOW to diagnose root causes for real failed assertions
    backend_code = read_file("backend/server.js")
    bugs = cluster_failures_into_bugs(newman_summary, race_results, sqlite_dump, backend_code)

    # Automated headless browser capture of failing request cards from Newman HTML report
    capture_failing_cards_headless(html_report_path, bugs, out_dir="hw06/evidence/bugs")

    write_bug_report_and_json("09-execution-and-bugs.md", "bugs.json", bugs)
    git_commit_artifacts(spec.endpoint, total_tcs=len(final_suite), total_bugs=len(bugs))

    if config.publish_github_issues:
        git_push("origin", "main")
        issues = run_script("hw06/scripts/create-github-issues.js", ["bugs.json"])
        link_issues_and_commit("09-execution-and-bugs.md", issues)
    else:
        run_script("hw06/scripts/create-github-issues.js", ["bugs.json", "--dry-run"])

    append_ai_audit_log("Antigravity (Gemini 4 Hydrogen)", target_endpoint, final_suite, bugs)
    return {"total_tcs": len(final_suite), "bugs": len(bugs), "published": config.publish_github_issues}
