"""
Pseudocode for the AI-Driven API Test Generator Agent Skill (HW06 - G9.5 Create Level)
Author: Student ID 23120183
Target SUT: EShop (Node.js/Express + SQLite)

Key Architectural Rules Encoded:
1. README.md is the sole Source of Truth for business constraints (no invented limits).
2. Black-box first: DO NOT inspect backend/server.js until AFTER Execute completes.
3. Step-by-step synthesis across 4 techniques (>= 35 TCs/API), preserving Single-Fault Assumption.
4. Blocking Human-in-the-Loop Gate (Audit VALID/INVALID/INCOMPLETE + >= 5 Human Extend TCs).
5. Automatic attachment of X-Student-Id header & continuous logging to ai-audit-report.md.
"""

from dataclasses import dataclass, field
from typing import List, Dict, Optional, Tuple


@dataclass
class ParameterSpec:
    name: str
    required: bool
    data_type: str
    constraints: List[str]          # Only rules explicitly stated in README.md
    max_length: Optional[int] = None  # None when README.md specifies no limit


@dataclass
class ApiSpecModel:
    endpoint: str
    method: str
    pool: str                       # "Pool A" | "Pool B" | "Pool C"
    feature_ids: List[str]          # e.g. ["FR-17", "FR-12"]
    auth_required: bool
    required_role: Optional[str]    # e.g. "admin" or None
    params: List[ParameterSpec]
    related_endpoints: List[str]    # e.g. GET /api/coupons, POST /api/apply-coupon
    security_rules: List[str]       # Applicable subset of SEC-01..SEC-07
    spec_gaps: List[str]            # Ambiguities (e.g. status 200 vs 201)


@dataclass
class TestCase:
    tc_id: str
    group: str                      # "Domain/BVA" | "State" | "Security" | "Schema" | "Extend"
    title: str
    steps: List[Dict]
    expected_oracle: str
    read_after_write_check: Optional[str] = None
    audit_status: str = "PENDING"   # "VALID" | "INVALID" | "INCOMPLETE"
    audit_note: str = ""
    missed_reason: str = ""         # Used for Extended TCs (Mục 6.3)


# ==============================================================================
# STAGE 1: SPEC PARSING & CONSTRAINT GUARD (No server.js access!)
# ==============================================================================
def parse_api_specification(
    target_endpoint: str,
    readme_text: str,
    api_spec_text: str,
    db_schema_text: str,
) -> ApiSpecModel:
    """
    Extracts structured API contract strictly from README.md (SRS), api_specification.md,
    and table column names from database.js without inventing undocumented constraints.
    """
    endpoint_meta = extract_endpoint_contract(api_spec_text, target_endpoint)
    srs_rules = extract_matching_fr_and_sec(readme_text, endpoint_meta.feature_ids)
    table_columns = extract_table_columns(db_schema_text, endpoint_meta.entity)

    params: List[ParameterSpec] = []
    for field_name in endpoint_meta.request_fields:
        explicit_constraints = lookup_srs_constraints(srs_rules, field_name)
        explicit_max_len = lookup_explicit_max_length(srs_rules, field_name)  # None unless stated
        params.append(
            ParameterSpec(
                name=field_name,
                required=is_required_in_srs(srs_rules, field_name),
                data_type=infer_type(endpoint_meta, field_name, table_columns),
                constraints=explicit_constraints,
                max_length=explicit_max_len,
            )
        )

    spec_gaps = detect_spec_gaps(endpoint_meta, srs_rules, table_columns)
    return ApiSpecModel(
        endpoint=target_endpoint,
        method=endpoint_meta.method,
        pool=endpoint_meta.pool,
        feature_ids=endpoint_meta.feature_ids,
        auth_required=endpoint_meta.requires_auth or ("FR-12" in srs_rules),
        required_role="admin" if "FR-12" in srs_rules else None,
        params=params,
        related_endpoints=find_coupled_endpoints(api_spec_text, srs_rules),
        security_rules=map_applicable_sec_rules(srs_rules, endpoint_meta),
        spec_gaps=spec_gaps,
    )


# ==============================================================================
# STAGE 2: STEP-BY-STEP TEST CASE SYNTHESIS (4 TECHNIQUES)
# ==============================================================================
def synthesize_domain_and_bva(spec: ApiSpecModel) -> List[TestCase]:
    """Enforces Single-Fault Assumption and keeps null/type/empty cases strictly separate."""
    cases: List[TestCase] = []
    cases.extend(build_valid_baseline_and_boundaries(spec))

    for param in spec.params:
        if param.required:
            cases.append(build_single_fault_case(spec, param.name, omit_key=True))
        if param.data_type == "string":
            for bad_val, label in [("", "empty"), ("   ", "whitespace"), (None, "null"), (12345, "number")]:
                cases.append(build_single_fault_case(spec, param.name, override=bad_val, tag=label))
            if param.max_length is None:
                # Explicitly test large length as VALID (200/201) + read-after-write check
                cases.append(build_unlimited_length_case(spec, param.name, length=256))
            else:
                cases.append(build_single_fault_case(spec, param.name, override="X" * (param.max_length + 1)))
        elif param.data_type == "number":
            cases.extend(build_numeric_boundary_faults(spec, param))
        elif param.data_type == "enum":
            cases.extend(build_enum_faults(spec, param))

    cases.extend(build_payload_structural_faults(spec))  # {}, malformed JSON, []
    return cases


def synthesize_state_transitions(spec: ApiSpecModel) -> List[TestCase]:
    """Models Pre-state -> Action -> Post-state with follow-up GET verification."""
    fsm = extract_state_machine(spec)
    cases: List[TestCase] = []
    for transition in fsm.transitions:
        tc = build_state_chain_case(spec, transition)
        tc.read_after_write_check = select_verify_endpoint(spec.related_endpoints)
        cases.append(tc)
    cases.append(build_failed_request_no_partial_state_case(spec))
    cases.append(build_duplicate_submission_case(spec))
    return cases


def synthesize_security_cases(spec: ApiSpecModel) -> List[TestCase]:
    """Covers JWT validation, RBAC role escalation, IDOR, Stored XSS, SQLi, Mass Assignment."""
    cases: List[TestCase] = []
    if spec.auth_required:
        cases.extend([
            build_auth_case(spec, mode="missing_header", expected=401),
            build_auth_case(spec, mode="malformed_header", expected=[401, 403]),
            build_auth_case(spec, mode="tampered_sig", expected=[401, 403]),
            build_auth_case(spec, mode="alg_none", expected=[401, 403]),
        ])
    if spec.required_role == "admin":
        cases.append(build_role_escalation_case(spec, account="seed_user_role_user", expected=403))
        cases.append(build_role_escalation_case(spec, account="fresh_user_role_user", expected=403))
    for param in spec.params:
        if param.data_type == "string":
            # Single-fault SQLi & Stored XSS with unique timestamp suffix
            cases.append(build_sqli_case(spec, target_param=param.name))
            cases.append(build_xss_case_with_get_verify(spec, target_param=param.name))
    cases.extend(build_mass_assignment_and_object_injection_cases(spec))
    return cases


def synthesize_schema_validation(spec: ApiSpecModel) -> List[TestCase]:
    """Verifies success contract, read-back entity types, error JSON format, and X-Student-Id."""
    return [
        build_success_schema_case(spec, forbid_fields=["password", "SECRET_KEY"]),
        build_entity_readback_schema_case(spec),
        build_error_contract_case(spec),
        build_custom_header_compatibility_case(spec, header=("X-Student-Id", "23120183")),
    ]


# ==============================================================================
# STAGE 3: SELF-ORACLE CONSISTENCY CHECK & HUMAN AUDIT/EXTEND GATE
# ==============================================================================
def pre_audit_consistency_check(raw_cases: List[TestCase], spec: ApiSpecModel) -> Tuple[List[TestCase], List[str]]:
    """Flags vague Oracles, bundled input variants, and undocumented assumptions before Human Review."""
    flagged_questions: List[str] = []
    for tc in raw_cases:
        if has_conditional_wording(tc.expected_oracle) or "/" in tc.expected_oracle:
            tc.audit_status = "INCOMPLETE"
            flagged_questions.append(f"{tc.tc_id}: Clarify deterministic Test Oracle strictly from README.md")
        elif mutates_state(tc) and not tc.read_after_write_check:
            tc.audit_status = "INCOMPLETE"
            flagged_questions.append(f"{tc.tc_id}: Add follow-up GET verification step")
        elif introduces_undocumented_constraint(tc, spec):
            tc.audit_status = "INVALID"
            flagged_questions.append(f"{tc.tc_id}: Constraint absent from README.md")
        else:
            tc.audit_status = "VALID"
    return raw_cases, flagged_questions


def human_audit_and_extend_gate(
    pre_audited: List[TestCase],
    human_audit_decisions: Dict[str, Tuple[str, str]],
    human_extended_cases: List[TestCase],
) -> List[TestCase]:
    """Blocking gate: applies human audit labels/fixes and requires >= 5 Human Extend TCs."""
    for tc in pre_audited:
        if tc.tc_id in human_audit_decisions:
            tc.audit_status, tc.expected_oracle = human_audit_decisions[tc.tc_id]

    assert len(human_extended_cases) >= 5, "HW06 requires >= 5 human-authored extended test cases"
    for ext_tc in human_extended_cases:
        assert ext_tc.missed_reason in {"Model limitations", "Prompt quality", "Characteristics of the API"}

    return pre_audited + human_extended_cases


# ==============================================================================
# STAGE 4 & 5: POSTMAN COMPILATION, NEWMAN EXECUTION & BUG REPORTING
# ==============================================================================
def compile_and_execute_pipeline(
    api_name: str,
    final_suite: List[TestCase],
    student_id: str,
    base_url: str = "http://localhost:3000",
    backend_source_path: str = "backend/server.js",
) -> None:
    # 1. Generate Postman Collection v2.1 (with global X-Student-Id pre-request) & CSV
    collection = build_postman_collection(api_name, final_suite, student_id=student_id)
    csv_rows = build_data_driven_csv(api_name, final_suite)
    export_postman_artifacts(collection, csv_rows)

    # 2. Boot fresh SUT server (DB reseeded) & execute Newman + concurrency probes
    summary = run_newman_against_localhost(collection, base_url=base_url)
    special_results = run_parallel_race_and_header_scripts(base_url=base_url)
    db_snapshot = inspect_sqlite_tables("backend/database.sqlite")

    # 3. ONLY NOW inspect backend source code to map failed assertions -> root causes
    backend_code = read_file(backend_source_path)
    bugs = cluster_failures_into_bugs(summary, special_results, db_snapshot, backend_code)

    write_bug_reports_and_github_json(api_name, bugs)
    restore_sqlite_before_commit("backend/database.sqlite")
    append_ai_audit_log(
        tool="Antigravity (Gemini 4 Hydrogen)",
        prompt=f"Execute {api_name} ({len(final_suite)} TCs)",
        output=f"Ran Newman, detected {len(bugs)} bugs",
    )
